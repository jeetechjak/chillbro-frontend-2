import type { Vendor } from '../../types';
import type { StoreLocation } from '../components/StorefrontLayout';

const geocodeCacheKey = 'chillbro-vendor-geocodes-v1';
type GeocodeCache = Record<string, StoreLocation>;

export const parseCoordinateText = (value: unknown): StoreLocation | null => {
  if (typeof value !== 'string') return null;
  const parts = value.split(/\s*,\s*/).map((part) => Number(part.trim()));
  if (parts.length !== 2 || !Number.isFinite(parts[0]) || !Number.isFinite(parts[1]) || Math.abs(parts[0]) > 90 || Math.abs(parts[1]) > 180) return null;
  return { latitude: parts[0], longitude: parts[1] };
};

const readGeocodeCache = (): GeocodeCache => {
  try {
    const value = JSON.parse(localStorage.getItem(geocodeCacheKey) || '{}') as GeocodeCache;
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
};

const saveGeocodeCache = (cache: GeocodeCache) => {
  try { localStorage.setItem(geocodeCacheKey, JSON.stringify(cache)); } catch { /* Storage may be disabled. */ }
};

const vendorAddress = (vendor: Vendor) => [
  vendor.address_line_1,
  vendor.address_line_2,
  vendor.city,
  vendor.state,
  vendor.postcode,
  vendor.country || 'Australia',
].filter((value) => value?.trim()).join(', ');

export function distanceKm(from: StoreLocation, to: StoreLocation): number {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const dLat = radians(to.latitude - from.latitude);
  const dLon = radians(to.longitude - from.longitude);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

const logDistanceCoordinates = (source: string, from: StoreLocation, to: StoreLocation) => {
  console.log('[Vendor distance]', {
    source,
    sourceCoordinates: { latitude: from.latitude, longitude: from.longitude },
    destinationCoordinates: { latitude: to.latitude, longitude: to.longitude },
  });
};

export async function locateVendors(vendors: Vendor[], location: StoreLocation, token: string, signal: AbortSignal): Promise<Record<string, number>> {
  const groups = new Map<string, Vendor[]>();
  const distances: Record<string, number> = {};
  const geocodeCache = readGeocodeCache();
  let cacheChanged = false;
  for (const vendor of vendors) {
    const configuredCoordinates = parseCoordinateText(vendor.coordinates);
    if (configuredCoordinates) {
      logDistanceCoordinates('admin vendor coordinates', location, configuredCoordinates);
      distances[String(vendor.id)] = distanceKm(location, configuredCoordinates);
      continue;
    }
    const latitude = vendor.latitude == null || vendor.latitude === '' ? NaN : Number(vendor.latitude);
    const longitude = vendor.longitude == null || vendor.longitude === '' ? NaN : Number(vendor.longitude);
    if (Number.isFinite(latitude) && Math.abs(latitude) <= 90 && Number.isFinite(longitude) && Math.abs(longitude) <= 180) {
      const vendorLocation = { latitude, longitude };
      logDistanceCoordinates('vendor coordinates', location, vendorLocation);
      distances[String(vendor.id)] = distanceKm(location, vendorLocation);
      continue;
    }
    const address = vendorAddress(vendor);
    if (!address || (!vendor.address_line_1?.trim() && !vendor.city?.trim() && !vendor.postcode?.trim())) continue;
    const cached = geocodeCache[address];
    if (cached && Number.isFinite(cached.latitude) && Number.isFinite(cached.longitude)) {
      logDistanceCoordinates('cached address coordinates', location, cached);
      distances[String(vendor.id)] = distanceKm(location, cached);
      continue;
    }
    if (!token) continue;
    groups.set(address, [...(groups.get(address) || []), vendor]);
  }
  const queue = [...groups.entries()];
  let failed = false;
  const worker = async () => {
    while (queue.length && !signal.aborted) {
      const entry = queue.shift();
      if (!entry) break;
      const [address, matches] = entry;
      const params = new URLSearchParams({ q: address, country: import.meta.env.VITE_MAPBOX_COUNTRY_CODES?.trim() || 'au,in', types: 'address', limit: '1', autocomplete: 'false', access_token: token });
      try {
        const response = await fetch(`https://api.mapbox.com/search/geocode/v6/forward?${params}`, { signal });
        if (!response.ok) { failed = true; continue; }
        const data = await response.json();
        const coordinates = data.features?.[0]?.geometry?.coordinates;
        if (!Array.isArray(coordinates) || !Number.isFinite(coordinates[0]) || !Number.isFinite(coordinates[1])) continue;
        const coordinatesLocation = { longitude: Number(coordinates[0]), latitude: Number(coordinates[1]) };
        geocodeCache[address] = coordinatesLocation;
        cacheChanged = true;
        logDistanceCoordinates('Mapbox geocoded address', location, coordinatesLocation);
        const distance = distanceKm(location, coordinatesLocation);
        matches.forEach(vendor => { distances[String(vendor.id)] = distance; });
      } catch { if (!signal.aborted) failed = true; }
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, queue.length) }, worker));
  if (cacheChanged && !signal.aborted) saveGeocodeCache(geocodeCache);
  if (failed && !Object.keys(distances).length && !signal.aborted) throw new Error('Unable to calculate distances right now.');
  return distances;
}

import type { Product } from '../types';
import { FALLBACK_PRODUCT_IMAGE } from './images';

const value = (item: Record<string, unknown>, key: string) => item[key];
const toStringList = (value: unknown) => Array.isArray(value)
  ? value.map((item) => typeof item === 'string' ? item.trim() : '').filter(Boolean)
  : [];
const isOfferActive = (specialPrice: number | null, starts: string | null, ends: string | null) => {
  if (specialPrice === null) return false;
  const now = Date.now();
  const start = starts ? new Date(starts).getTime() : Number.NEGATIVE_INFINITY;
  const end = ends ? new Date(ends).getTime() : Number.POSITIVE_INFINITY;
  return (!Number.isFinite(start) || now >= start) && (!Number.isFinite(end) || now <= end);
};
export const mapProduct = (raw: Record<string, unknown>): Product => {
  const images = Array.isArray(value(raw, 'images')) ? (value(raw, 'images') as Array<Record<string, unknown>>).sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0)).map((image) => String(image.url ?? '')).filter(Boolean) : [];
  const primary = String(value(raw, 'base_image') || images[0] || FALLBACK_PRODUCT_IMAGE);
  const categories = Array.isArray(value(raw, 'categories')) ? value(raw, 'categories') as Array<{ id: string; name: string; urlKey?: string }> : [];
  const basePrice = Number(value(raw, 'base_price') ?? value(raw, 'price') ?? 0);
  const specialPriceValue = value(raw, 'special_price');
  const specialPrice = specialPriceValue === null || specialPriceValue === undefined ? null : Number(specialPriceValue);
  const offerStarts = value(raw, 'special_from') ? String(value(raw, 'special_from')) : null;
  const offerEnds = value(raw, 'special_to') ? String(value(raw, 'special_to')) : null;
  const relatedProducts = Array.isArray(value(raw, 'related_products'))
    ? (value(raw, 'related_products') as Array<Record<string, unknown>>).map(mapProduct)
    : [];
  const address = [value(raw, 'vendor_address_line_1'), value(raw, 'vendor_address_line_2'), value(raw, 'vendor_city'), [value(raw, 'vendor_state'), value(raw, 'vendor_postcode')].filter(Boolean).join(' '), value(raw, 'vendor_country')].filter(Boolean).join(', ');
  return { id: String(value(raw, 'id') ?? ''), name: String(value(raw, 'name') ?? 'Product'), description: String(value(raw, 'short_description') || value(raw, 'description') || ''), fullDescription: String(value(raw, 'product_description') || value(raw, 'description') || value(raw, 'short_description') || ''), size: String(value(raw, 'size') || ''), price: isOfferActive(specialPrice, offerStarts, offerEnds) ? specialPrice ?? basePrice : basePrice, basePrice, rating: Number(value(raw, 'rating') ?? 0), reviews: Number(value(raw, 'review_count') ?? 0), image: primary, imageAlt: String(value(raw, 'name') ?? 'Product'), vendorId: value(raw, 'vendor_id') as string | number | undefined, vendorName: value(raw, 'vendor_name') as string | undefined, vendorAddress: address, vendorLatitude: value(raw, 'vendor_latitude') == null ? null : Number(value(raw, 'vendor_latitude')), vendorLongitude: value(raw, 'vendor_longitude') == null ? null : Number(value(raw, 'vendor_longitude')), brand: value(raw, 'brand') as string | undefined, brandId: value(raw, 'brand_id') as string | undefined, category: categories[0]?.name, categories, stock: Number(value(raw, 'qty') ?? 0), isInStock: value(raw, 'is_in_stock') === true || String(value(raw, 'is_in_stock')).toLowerCase() === 'true', status: value(raw, 'status') ? String(value(raw, 'status')) : undefined, compareAtPrice: value(raw, 'compare_at_price') as number | null, specialPrice, offerStarts, offerEnds, taxPercentage: Number(value(raw, 'tax_percentage') ?? 0), origin: value(raw, 'origin') ? String(value(raw, 'origin')) : undefined, tastingNotes: toStringList(value(raw, 'tasting_notes')), tone: value(raw, 'tone') ? String(value(raw, 'tone')) : undefined, relatedProducts, images: [primary, ...images.filter((image) => image !== primary)], sku: value(raw, 'sku') as string | undefined };
};

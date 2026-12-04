import { useEffect, useState } from 'react';
import { apiRequest } from '../config/api';
export interface PlatformPricing { platform_service_fee: number; minimum_delivery_charge: number; tax_percentage: number; }
const defaults: PlatformPricing = { platform_service_fee: 0, minimum_delivery_charge: 0, tax_percentage: 0 };
export const usePricing = () => {
  const [pricing, setPricing] = useState<PlatformPricing>(defaults);
  useEffect(() => { apiRequest<{ data: Record<string, unknown> }>('/api/platform-pricing').then((result) => setPricing({ platform_service_fee: Number(result.data.platform_service_fee ?? 0), minimum_delivery_charge: Number(result.data.minimum_delivery_charge ?? 0), tax_percentage: Number(result.data.tax_percentage ?? 0) })).catch(() => setPricing(defaults)); }, []);
  return pricing;
};

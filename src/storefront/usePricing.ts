import { useEffect, useState } from "react";
import { apiRequest } from "../config/api";
export interface PlatformPricing {
  platform_service_fee: number;
  minimum_delivery_charge: number;
  included_delivery_distance_km: number;
  additional_delivery_charge_per_km: number;
  delivery_admin_commission_percentage: number;
  tax_percentage: number;
}
const defaults: PlatformPricing = {
  platform_service_fee: 0,
  minimum_delivery_charge: 0,
  included_delivery_distance_km: 0,
  additional_delivery_charge_per_km: 0,
  delivery_admin_commission_percentage: 0,
  tax_percentage: 0,
};

export const calculateDistanceDeliveryCharge = ({
  minimumCharge,
  includedDistanceKm,
  additionalChargePerKm,
  distanceKm,
}: {
  minimumCharge: number;
  includedDistanceKm: number;
  additionalChargePerKm: number;
  distanceKm: number | null;
}) => {
  const billableDistanceKm = distanceKm == null ? null : Math.ceil(Math.max(0, distanceKm));
  const extraDistance = distanceKm == null
    ? 0
    : Math.max(0, billableDistanceKm - Math.max(0, includedDistanceKm));
  return Math.round((Math.max(0, minimumCharge) + extraDistance * Math.max(0, additionalChargePerKm)) * 100) / 100;
};

export const usePricing = (distanceKm: number | null = null) => {
  const [pricing, setPricing] = useState<PlatformPricing>(defaults);
  useEffect(() => {
    apiRequest<{ data: Record<string, unknown> }>("/api/platform-pricing")
      .then((result) =>
        setPricing({
          platform_service_fee: Number(result.data.platform_service_fee ?? 0),
          minimum_delivery_charge: Number(
            result.data.minimum_delivery_charge ?? 0,
          ),
          included_delivery_distance_km: Number(
            result.data.included_delivery_distance_km ?? 0,
          ),
          additional_delivery_charge_per_km: Number(
            result.data.additional_delivery_charge_per_km ?? 0,
          ),
          delivery_admin_commission_percentage: Number(
            result.data.delivery_admin_commission_percentage ?? 0,
          ),
          tax_percentage: Number(result.data.tax_percentage ?? 0),
        }),
      )
      .catch(() => setPricing(defaults));
  }, []);
  // The customer-facing amount follows the backend formula. Coordinates are
  // Distance is rounded up to the next whole kilometre, matching the API.
  // The admin delivery commission is retained from this amount for settlement
  // and is never added to the customer bill.
  const deliveryCharge = calculateDistanceDeliveryCharge({
    minimumCharge: pricing.minimum_delivery_charge,
    includedDistanceKm: pricing.included_delivery_distance_km,
    additionalChargePerKm: pricing.additional_delivery_charge_per_km,
    distanceKm,
  });
  return { ...pricing, deliveryCharge };
};

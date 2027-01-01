import { formatPrice } from '../../utils/format';

type DeliveryChargeNoteProps = {
  minimumCharge: number;
  includedDistanceKm: number;
  additionalChargePerKm: number;
  distanceKm?: number | null;
  deliveryCommissionAmount?: number;
  totalDeliveryCharge?: number;
};

export default function DeliveryChargeNote({ minimumCharge, includedDistanceKm, additionalChargePerKm, distanceKm, deliveryCommissionAmount = 0, totalDeliveryCharge }: DeliveryChargeNoteProps) {
  const billableDistance = distanceKm == null ? null : Math.ceil(Math.max(0, distanceKm));
  const extraDistance = billableDistance == null ? 0 : Math.max(0, billableDistance - includedDistanceKm);
  const baseDeliveryFee = Math.round((minimumCharge + extraDistance * additionalChargePerKm) * 100) / 100;
  const total = totalDeliveryCharge ?? Math.round((baseDeliveryFee + deliveryCommissionAmount) * 100) / 100;
  const distanceText = distanceKm == null
    ? 'Delivery distance is not available yet; the minimum charge is shown.'
    : `Actual vendor distance: ${distanceKm.toFixed(1)} km. Billable distance: ${billableDistance} km (rounded up).`;

  return <small className="delivery-charge-note">
    {distanceText} Formula: {formatPrice(minimumCharge)} + (({billableDistance ?? 0} - {includedDistanceKm}) × {formatPrice(additionalChargePerKm)}) = {formatPrice(distanceKm == null ? minimumCharge : baseDeliveryFee)} base fee + {formatPrice(deliveryCommissionAmount)} delivery commission = {formatPrice(distanceKm == null ? minimumCharge : total)} total delivery charge.
  </small>;
}

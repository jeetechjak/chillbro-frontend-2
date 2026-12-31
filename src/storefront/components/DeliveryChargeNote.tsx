import { formatPrice } from '../../utils/format';

type DeliveryChargeNoteProps = {
  minimumCharge: number;
  includedDistanceKm: number;
  additionalChargePerKm: number;
  distanceKm?: number | null;
};

export default function DeliveryChargeNote({ minimumCharge, includedDistanceKm, additionalChargePerKm, distanceKm }: DeliveryChargeNoteProps) {
  const billableDistance = distanceKm == null ? null : Math.ceil(Math.max(0, distanceKm));
  const extraDistance = billableDistance == null ? 0 : Math.max(0, billableDistance - includedDistanceKm);
  const calculatedCharge = Math.round((minimumCharge + extraDistance * additionalChargePerKm) * 100) / 100;
  const distanceText = distanceKm == null
    ? 'Delivery distance is not available yet; the minimum charge is shown.'
    : `Actual vendor distance: ${distanceKm.toFixed(1)} km. Billable distance: ${billableDistance} km (rounded up).`;

  return <small className="delivery-charge-note">
    {distanceText} Formula: {formatPrice(minimumCharge)} + (({billableDistance ?? 0} - {includedDistanceKm}) × {formatPrice(additionalChargePerKm)}) = {formatPrice(distanceKm == null ? minimumCharge : calculatedCharge)}.
    The admin delivery commission is retained from this charge and is not added to your total.
  </small>;
}

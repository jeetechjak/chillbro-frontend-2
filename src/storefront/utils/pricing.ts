/**
 * Extracts tax from a tax-inclusive gross amount.
 * Example: A$110 at 10% GST contains A$10 GST.
 */
export const includedTaxAmount = (grossAmount: number, taxPercentage: number) => {
  const gross = Number(grossAmount);
  const rate = Number(taxPercentage);
  if (!Number.isFinite(gross) || !Number.isFinite(rate) || gross <= 0 || rate <= 0) return 0;
  return (gross * rate) / (100 + rate);
};

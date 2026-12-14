/** The one delivery-fee rule, used by the server to charge and by the order summary to quote. */
export function shippingFeeFor(
  rules: { freeShippingThreshold: number | null; shippingTiers: { districts: string[]; fee: number }[]; defaultShippingFee: number },
  subtotal: number,
  district: string,
): number {
  if (rules.freeShippingThreshold !== null && subtotal >= rules.freeShippingThreshold) return 0
  return rules.shippingTiers.find((t) => t.districts.includes(district))?.fee ?? rules.defaultShippingFee
}

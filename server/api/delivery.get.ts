/** The delivery rules an order summary needs to quote a total before checkout. */
export default defineEventHandler(async () => {
  const { shippingTiers, defaultShippingFee, freeShippingThreshold, minimumOrderValue } = await getSettings()
  return { shippingTiers, defaultShippingFee, freeShippingThreshold, minimumOrderValue }
})

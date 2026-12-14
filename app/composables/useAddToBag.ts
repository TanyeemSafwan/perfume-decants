export function useAddToBag() {
  const cart = useCartStore()
  return (product: any, variant: any, qty = 1) => cart.add({
    productId: product.id,
    variantId: variant.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    imageUrl: mainPhoto(product),
    family: scentFamily(product.notes),
    sizeMl: variant.sizeMl,
    unitPrice: variant.price,
  }, qty)
}

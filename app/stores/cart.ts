import { defineStore } from 'pinia'

export interface CartLine {
  productId: string
  variantId: string
  qty: number
  // Display snapshot, refreshed by validateCart() — never trusted for the order itself.
  slug: string
  name: string
  brand: string
  imageUrl?: string
  family?: string
  sizeMl: number
  unitPrice: number
}

/**
 * The one cart used by both the full storefront (cart.vue / checkout.vue)
 * and the standalone /order quick-order page — selections made on either
 * page show up on the other, because they're the same store, persisted to
 * localStorage so it survives reloads and the Facebook in-app browser's
 * aggressive backgrounding.
 */
export const useCartStore = defineStore('cart', {
  state: () => ({
    lines: [] as CartLine[],
    lastValidation: null as null | { allValid: boolean; lines: any[] },
  }),

  getters: {
    itemCount: (state) => state.lines.reduce((sum, l) => sum + l.qty, 0),
    subtotal: (state) => state.lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0),
    isEmpty: (state) => state.lines.length === 0,
    key: () => (productId: string, variantId: string) => `${productId}:${variantId}`,
  },

  actions: {
    findLine(productId: string, variantId: string) {
      return this.lines.find((l) => l.productId === productId && l.variantId === variantId)
    },

    add(line: Omit<CartLine, 'qty'>, qty = 1) {
      const existing = this.findLine(line.productId, line.variantId)
      if (existing) {
        existing.qty += qty
      } else {
        this.lines.push({ ...line, qty })
      }
    },

    setQty(productId: string, variantId: string, qty: number) {
      const line = this.findLine(productId, variantId)
      if (!line) return
      if (qty <= 0) {
        this.remove(productId, variantId)
        return
      }
      line.qty = qty
    },

    remove(productId: string, variantId: string) {
      this.lines = this.lines.filter((l) => !(l.productId === productId && l.variantId === variantId))
    },

    clear() {
      this.lines = []
      this.lastValidation = null
    },

    /** Re-checks every line against the live catalog before checkout proceeds. */
    async validate() {
      if (this.lines.length === 0) {
        this.lastValidation = { allValid: true, lines: [] }
        return this.lastValidation
      }
      const result = await $fetch('/api/cart/validate', {
        method: 'POST',
        body: { items: this.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty })) },
      })
      this.lastValidation = result

      // Sync price/availability corrections back into the displayed cart.
      for (const line of result.lines) {
        if (!line.valid) continue
        const existing = this.findLine(line.productId, line.variantId)
        if (existing) {
          existing.unitPrice = line.unitPrice
          existing.name = line.productName
          existing.brand = line.brand
          existing.slug = line.slug
          existing.imageUrl = line.imageUrl
          existing.sizeMl = line.sizeMl
        }
      }
      this.lines = this.lines.filter((l) =>
        result.lines.some((r: any) => r.valid && r.productId === l.productId && r.variantId === l.variantId),
      )
      return result
    },
  },
  // Persistence is handled by app/plugins/pinia-persist.client.ts, deliberately
  // deferred to after mount — see that file for why.
})

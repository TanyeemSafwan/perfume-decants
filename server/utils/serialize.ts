import type { ProductDoc, OrderDoc, CollectionDoc } from './db'

/** Converts a Mongo product document to the plain JSON shape the client receives. */
export function serializeProduct(doc: ProductDoc) {
  return {
    id: String(doc._id),
    slug: doc.slug,
    name: doc.name,
    brand: doc.brand,
    concentration: doc.concentration,
    gender: doc.gender,
    shortDescription: doc.shortDescription,
    description: doc.description,
    notes: doc.notes,
    accords: doc.accords,
    longevity: doc.longevity,
    sillage: doc.sillage,
    variants: doc.variants,
    stockMode: doc.stockMode,
    bottleStockMl: doc.bottleStockMl,
    images: doc.images,
    status: doc.status,
    featured: doc.featured,
    tags: doc.tags,
    collectionSlugs: doc.collectionSlugs,
    seo: doc.seo,
  }
}
export type PublicProduct = ReturnType<typeof serializeProduct>

/** Full admin-facing order shape — everything, for the admin orders screen. */
export function serializeOrderAdmin(doc: OrderDoc) {
  return {
    id: String(doc._id),
    orderNumber: doc.orderNumber,
    trackingId: doc.trackingId,
    customer: doc.customer,
    channel: doc.channel,
    shipping: doc.shipping,
    items: doc.items,
    subtotal: doc.subtotal,
    shippingFee: doc.shippingFee,
    discount: doc.discount,
    total: doc.total,
    paymentMethod: doc.paymentMethod,
    paymentStatus: doc.paymentStatus,
    status: doc.status,
    statusHistory: doc.statusHistory,
    courier: doc.courier,
    attribution: doc.attribution,
    adminNote: doc.adminNote,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

/** Restricted public view for the /track lookup — no address, no phone, no customer name. */
export function serializeOrderPublicTracking(doc: OrderDoc) {
  return {
    orderNumber: doc.orderNumber,
    trackingId: doc.trackingId,
    status: doc.status,
    statusHistory: doc.statusHistory.map((h) => ({ status: h.status, at: h.at })),
    items: doc.items.map((i) => ({
      productName: i.productName,
      sizeMl: i.sizeMl,
      qty: i.qty,
      imageUrl: i.imageUrl,
    })),
    total: doc.total,
    courier: doc.courier?.consignmentId ? { consignmentId: doc.courier.consignmentId, name: doc.courier.name } : undefined,
    createdAt: doc.createdAt,
  }
}

export function serializeCollection(doc: CollectionDoc) {
  return {
    id: String(doc._id),
    slug: doc.slug,
    name: doc.name,
    description: doc.description,
    heroImage: doc.heroImage,
    productIds: doc.productIds,
    sortOrder: doc.sortOrder,
  }
}

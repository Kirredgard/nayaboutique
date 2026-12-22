import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { getPayloadClient } from '@/lib/payload'
import Store from './Store'

export const metadata: Metadata = {
  title: 'Naya Market — Tout ce que vous aimez, au même endroit',
  description: 'Mode, beauté, accessoires et essentiels du quotidien. Livraison partout au Sénégal.',
}

async function readCatalog() {
  const payload = await getPayloadClient()
  const [categories, products] = await Promise.all([
    payload.find({ collection: 'categories', overrideAccess: false, depth: 1, pagination: false, sort: '_order', where: { visible: { equals: true } } }),
    payload.find({ collection: 'products', overrideAccess: false, depth: 1, pagination: false, sort: 'createdAt' }),
  ])
  const publicIds = new Set(categories.docs.map(c => c.id))
  return {
    categories: categories.docs.map(c => ({ id: c.id, name: c.name, title: c.title, image: typeof c.image === 'object' ? c.image?.url ?? null : null })),
    products: products.docs.flatMap(p => {
      if (typeof p.category !== 'object' || !p.category || !publicIds.has(p.category.id)) return []
      return [{ id: p.id, name: p.name, price: p.price, stock: p.stock, promotion: Boolean(p.promotion), legacyId: p.legacyId,
        category: p.category.id, categoryName: p.category.title, image: typeof p.image === 'object' ? p.image?.url ?? null : null }]
    }),
  }
}

const cachedCatalog = unstable_cache(readCatalog, ['naya-catalog'], { tags: ['naya-catalog'] })

export default async function HomePage() {
  // CLI imports don't run inside Next's request cache. Preview reflects them immediately.
  return <Store {...await (process.env.NODE_ENV === 'development' ? readCatalog() : cachedCatalog())} />
}

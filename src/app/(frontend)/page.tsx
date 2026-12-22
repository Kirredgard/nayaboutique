import type { Metadata } from 'next'
import Store from './Store'
import catalog from '@/data/catalog.json'

export const dynamic = 'force-static'
export const metadata: Metadata = {
  title: 'Naya Market — Tout ce que vous aimez, au même endroit',
  description: 'Mode, beauté, accessoires et essentiels du quotidien. Livraison partout au Sénégal.',
}

export default function HomePage() {
  return <Store categories={catalog.categories} products={catalog.products} />
}

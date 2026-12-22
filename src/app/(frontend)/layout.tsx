import type { Metadata } from 'next'
import './styles.css'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

export const metadata: Metadata = {
  title: 'Naya Market — Mode, beauté et essentiels',
  description: 'Mode, beauté, accessoires et essentiels du quotidien. Livraison partout au Sénégal.',
  robots: { index: true, follow: true },
  icons: { icon: `${basePath}/naya/logo.webp` },
  openGraph: {
    title: 'Naya Market',
    description: 'Mode, beauté, accessoires et essentiels du quotidien.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-white text-zinc-950 antialiased">{children}</body>
    </html>
  )
}

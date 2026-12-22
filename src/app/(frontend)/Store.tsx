'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { money, parseCart, type Cart, type CategoryCard, type ProductCard } from '@/lib/commerce'
import { Checkout } from './ShopPanels'
import { WHATSAPP_URL } from '@/lib/site-config'

const assets = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/naya/`
const services = [
  { icon: 'truck', title: 'Livraison rapide', detail: 'Partout au Sénégal' },
  { icon: 'card', title: 'Paiement après confirmation', detail: 'Modalités communiquées par la boutique' },
  { icon: 'chat', title: 'À votre écoute', detail: 'Service client 7j/7' },
] as const
const paths = {
  truck: 'M1 5h14v12H1z M15 9h4l4 4v4h-8 M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M19 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  card: 'M3 5h18v14H3z M3 10h18 M7 15h3',
  chat: 'M21 11a9 9 0 0 1-13 8l-5 2 1.5-5A9 9 0 1 1 21 11Z M8 11h8',
  search: 'M15.5 15.5 21 21 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  heart: 'M20.8 8.6c0 4.3-8.8 9.9-8.8 9.9S3.2 13 3.2 8.6a4.6 4.6 0 0 1 8.8-1.7 4.6 4.6 0 0 1 8.8 1.7Z',
  account: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  bag: 'M5 8h14l2 13H3z M9 10V6a3 3 0 0 1 6 0v4',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  close: 'm6 6 12 12 M18 6 6 18',
  arrow: 'M4 12h15 M13 6l6 6-6 6',
  up: 'M12 20V4 M6 10l6-6 6 6',
  pin: 'M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
}
type IconName = keyof typeof paths
type Panel = 'Recherche' | 'Mon panier' | 'Mon compte' | 'Menu'
const wrap = 'mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12'
const iconButton = 'relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#f4ebdc]'
const headerIcon = 'relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors hover:text-bronze'
const goldButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gold px-5 text-sm font-bold text-ink transition-colors hover:bg-[#f7d691]'

const heroSlides = [
  {
    first: 'TOUT CE QUE VOUS AIMEZ,',
    accent: 'AU MÊME ENDROIT',
    description: 'Mode, beauté, accessoires et essentiels du quotidien.',
  },
  {
    first: 'VOTRE STYLE,',
    accent: 'VOTRE UNIVERS',
    description: 'Découvrez des essentiels choisis pour vous accompagner chaque jour.',
  },
  {
    first: 'LA BEAUTÉ DES DÉTAILS,',
    accent: 'LE PLAISIR DE CHOISIR',
    description: 'Mode, parfums, accessoires et idées cadeaux réunis au même endroit.',
  },
  {
    first: 'FAITES-VOUS PLAISIR,',
    accent: 'TOUT SIMPLEMENT',
    description: 'Vos envies du quotidien prennent place chez Naya Market.',
  },
] as const


function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

function Photo({ src, alt, className }: { src: string | null; alt: string; className: string }) {
  const [failed, setFailed] = useState(false)
  const hero = src?.startsWith('hero')
  return failed || !src
    ? <span aria-hidden={!alt} className={`${className} grid place-items-center bg-paper px-3 text-center text-sm text-bronze`}>{alt}</span>
    : <Image src={src.startsWith('/') || src.startsWith('https://') ? src : assets + src} alt={alt}
      width={src === 'hero-desktop.jpg' ? 1101 : src === 'hero-mobile.jpg' ? 338 : 480}
      height={src === 'hero-desktop.jpg' ? 312 : src === 'hero-mobile.jpg' ? 224 : 480}
      sizes={hero ? '100vw' : '(max-width: 768px) 50vw, 25vw'} loading={hero ? 'eager' : undefined} onError={() => setFailed(true)} className={className} />
}

function Brand({ footer = false, onClick }: { footer?: boolean; onClick: () => void }) {
  return (
    <a href="#accueil" onClick={onClick} aria-label="Naya Market, accueil" className={`inline-flex shrink-0 items-center rounded-lg ${footer ? 'bg-white p-1.5' : ''}`}>
      <Image
        src={`${assets}logo.webp`}
        alt="Naya Market — Tout ce que vous aimez, au même endroit."
        width={1254}
        height={1254}
        className={footer ? 'h-16 w-16 object-contain' : 'h-16 w-16 object-contain md:h-[82px] md:w-[82px]'}
      />
    </a>
  )
}

function getCart(products: ProductCard[]): Cart {
  try {
    const current = localStorage.getItem('naya-guest-cart')
    if (current) return Object.fromEntries((parseCart(JSON.parse(current)) ?? []).map(line => [line.id, line.quantity]))
    const saved = JSON.parse(localStorage.getItem('naya_cart_v2') || '[]') as { id: number; qty: number }[]
    return Object.fromEntries(saved.flatMap(({ id, qty }) => {
      const product = products.find(p => p.legacyId === id)
      return product && Number.isInteger(qty) && qty > 0 ? [[product.id, Math.min(99, qty)]] : []
    }))
  } catch { return {} }
}

export default function Store({ categories, products }: { categories: CategoryCard[]; products: ProductCard[] }) {
  const [view, setView] = useState('Accueil')
  const [heroSlide, setHeroSlide] = useState(0)
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [favorites, setFavorites] = useState<string[]>([])
  const [cart, setCart] = useState<Cart>({})
  const [ready, setReady] = useState(false)
  const [panel, setPanel] = useState<Panel>('Menu')
  const dialog = useRef<HTMLDialogElement>(null)
  const catalog = useRef<HTMLElement>(null)
  const cartProducts = products.filter(p => cart[p.id])
  const count = cartProducts.reduce((n, p) => n + cart[p.id], 0)
  const total = cartProducts.reduce((n, p) => n + p.price * cart[p.id], 0)
  const list = products.filter(p => {
    if (view === 'Promotions') return p.promotion
    if (view === 'Favoris') return favorites.includes(p.id)
    if (view === 'Recherche') return `${p.name} ${p.categoryName}`.toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr'))
    if (categories.some(c => c.id === view)) return p.category === view
    return true
  })
  const cartLines = (value: Cart) => Object.entries(value).filter(([, quantity]) => quantity > 0).map(([id, quantity]) => ({ id, quantity }))
  useEffect(() => {
    setCart(getCart(products))
    setReady(true)
    try { setFavorites(JSON.parse(localStorage.getItem('naya-favorites') || '[]')) } catch { setFavorites([]) }
  }, [products])

  function persist(next: Cart) {
    try { localStorage.setItem('naya-guest-cart', JSON.stringify(cartLines(next))) } catch { /* Le panier reste utilisable pendant la session. */ }
  }

  function changeQty(id: string, delta: number) {
    if (!ready) return
    const product = products.find(p => p.id === id)
    const quantity = (cart[id] || 0) + delta
    if (!product || (delta > 0 && (quantity > product.stock || quantity > 99 || (!cart[id] && cartLines(cart).length >= 40)))) return
    const next = { ...cart, [id]: Math.max(0, quantity) }
    setCart(next)
    persist(next)
  }

  function open(next: Panel) {
    setPanel(next)
  }

  // Open after rendering the selected panel so native dialog focus lands on its controls.
  function show(next: Panel) {
    open(next)
    requestAnimationFrame(() => {
      dialog.current?.showModal()
      if (next === 'Recherche') dialog.current?.querySelector('input')?.focus()
    })
  }

  function select(next: string) {
    setView(next)
    dialog.current?.close()
  }

  const nav = [{ id: 'Accueil', name: 'Accueil' }, ...categories, { id: 'Promotions', name: 'Promos' }]
  const label = view === 'Accueil' ? 'Nos coups de cœur' : view === 'Recherche' ? `Résultats pour « ${query} »` : categories.find(c => c.id === view)?.title ?? view
  const serviceTiles = (
    <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
      {services.map(s => <div key={s.icon} className="flex items-center gap-4 bg-paper px-5 py-4 lg:px-7">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#f5e6c8] text-bronze"><Icon name={s.icon} /></span>
        <div><p className="font-bold">{s.title}</p><p className="text-sm text-[#64594c]">{s.detail}</p></div>
      </div>)}
    </div>
  )

  return (
    <div id="accueil" className="min-h-screen bg-white font-sans text-ink">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:bg-white focus:p-3">Aller au contenu</a>
      <header className="border-b border-[#ddd3c4] bg-[#fdfcf9] text-[#222923]">
        <div className="mx-auto flex min-h-[72px] w-full max-w-[1600px] items-center justify-between gap-2 px-3 py-2 md:min-h-[100px] md:px-6 lg:grid lg:grid-cols-[1.12fr_auto_1fr] lg:gap-4 lg:px-8 xl:px-[3.85%]">
          <div className="flex min-w-0 items-center gap-1">
            <button className={`${headerIcon} md:hidden`} aria-label="Ouvrir le menu" aria-haspopup="dialog" onClick={() => show('Menu')}><Icon name="menu" /></button>
            <a href="#accueil" aria-label="Naya Market, accueil" onClick={() => select('Accueil')} className="block h-[62px] w-[62px] shrink-0 md:h-[84px] md:w-[84px]">
              <Image src={`${assets}logo.webp`} alt="Naya Market" width={1254} height={1254} priority className="size-full object-contain" />
            </a>
          </div>
          <nav aria-label="Navigation principale" className="hidden flex-wrap items-center justify-center gap-x-3 md:flex lg:gap-x-5">
            {nav.map(item => (
              <a key={item.id} href={item.id === 'Accueil' ? '#accueil' : '#products'} onClick={() => select(item.id)} aria-current={view === item.id ? 'location' : undefined}
                className={`inline-flex min-h-11 items-center justify-center rounded-sm text-center text-[13px] transition-colors hover:text-bronze hover:underline hover:underline-offset-4 ${item.id === 'Promotions' ? 'font-bold text-bronze' : 'font-medium'}`}>
                {item.name}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center justify-end gap-1 lg:-mr-1">
            <button aria-label="Rechercher" aria-haspopup="dialog" className={headerIcon} onClick={() => show('Recherche')}><Icon name="search" /></button>
            <button aria-label="Mon compte" aria-haspopup="dialog" className={`${headerIcon} hidden! md:inline-flex!`} onClick={() => show('Mon compte')}><Icon name="account" /></button>
            <button aria-label={`Panier, ${count} article${count === 1 ? '' : 's'}`} aria-haspopup="dialog" className={headerIcon} onClick={() => show('Mon panier')}>
              <Icon name="bag" />
              <span className="absolute top-0 right-0.5 grid min-h-4 min-w-4 place-items-center rounded-full bg-[#222923] px-1 text-xs leading-none font-bold text-white">{count}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="contenu" className="w-full pb-9">
        <section aria-label="À la une chez Naya Market" className="relative w-full overflow-hidden bg-[#f7ead8]">
          <div className="relative hidden sm:block">
            <Photo src="hero-desktop.jpg" alt="Une cliente dans une boutique élégante, entourée d'un sac, de parfum et d'idées cadeaux Naya Market." className="block aspect-[3.5/1] min-h-[270px] max-h-[410px] w-full object-cover object-center" />
            <div className="absolute inset-y-0 left-0 flex w-[58%] flex-col justify-center bg-gradient-to-r from-[#fffaf3] via-[#fffaf3]/95 to-[#fffaf3]/5 px-6 lg:px-12 xl:px-16">
              <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.2em] text-bronze">Naya Market · Sénégal</p>
              <h1 className="max-w-[18ch] font-display text-2xl font-extrabold uppercase leading-[1.06] text-[#171411] lg:text-4xl xl:text-[42px]">
                <span className="block">{heroSlides[heroSlide].first}</span>
                <span className="mt-1 block text-[#b47a12]">{heroSlides[heroSlide].accent}</span>
              </h1>
              <p className="mt-3 max-w-[39ch] text-sm font-medium leading-snug text-[#171411] lg:text-lg">{heroSlides[heroSlide].description}</p>
              <a href="#products" onClick={() => select('Accueil')} className={`${goldButton} mt-5 w-fit bg-[#d99b19] px-7 text-white shadow-sm hover:bg-[#bd810e]`}>
                DÉCOUVRIR LA BOUTIQUE <Icon name="arrow" className="size-4" />
              </a>
            </div>
            <button type="button" aria-label="Bannière précédente" onClick={() => setHeroSlide(current => (current + heroSlides.length - 1) % heroSlides.length)} className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-md transition hover:bg-white lg:size-11">
              <Icon name="arrow" className="size-5 rotate-180" />
            </button>
            <button type="button" aria-label="Bannière suivante" onClick={() => setHeroSlide(current => (current + 1) % heroSlides.length)} className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-md transition hover:bg-white lg:size-11">
              <Icon name="arrow" className="size-5" />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/15 px-3 py-1.5">
              {heroSlides.map((slide, index) => <button key={slide.accent} type="button" aria-label={`Afficher la bannière ${index + 1}`} aria-pressed={heroSlide === index} onClick={() => setHeroSlide(index)} className={`size-3 rounded-full border border-white transition ${heroSlide === index ? 'bg-[#e6a817]' : 'bg-white/90'}`} />)}
            </div>
          </div>
          <div className="sm:hidden">
            <Photo src="hero-mobile.jpg" alt="Une cliente dans une boutique élégante, entourée d'un sac, de parfum et d'idées cadeaux Naya Market." className="block aspect-[3/2] w-full object-cover object-center" />
            <div className="px-5 py-5 text-center">
              <p className="mb-1 text-xs font-extrabold uppercase tracking-[0.16em] text-bronze">Naya Market · Sénégal</p>
              <h1 className="font-display text-2xl font-extrabold uppercase leading-tight text-ink">
                {heroSlides[heroSlide].first} <span className="text-[#b47a12]">{heroSlides[heroSlide].accent}</span>
              </h1>
              <p className="mt-2 text-sm font-medium text-[#64594c]">{heroSlides[heroSlide].description}</p>
              <a href="#products" onClick={() => select('Accueil')} className={`${goldButton} mt-4 w-full bg-[#d99b19] text-white hover:bg-[#bd810e]`}>DÉCOUVRIR LA BOUTIQUE <Icon name="arrow" className="size-4" /></a>
              <div className="mt-4 flex justify-center gap-2">
                {heroSlides.map((slide, index) => <button key={slide.accent} type="button" aria-label={`Afficher la bannière ${index + 1}`} aria-pressed={heroSlide === index} onClick={() => setHeroSlide(index)} className={`size-2.5 rounded-full border border-[#b47a12] ${heroSlide === index ? 'bg-[#d99b19]' : 'bg-white'}`} />)}
              </div>
            </div>
          </div>
        </section>

        <div className={`${wrap} pt-4 sm:pt-5`}>
        <section id="categories" aria-label="Rayons de la boutique" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map(c => <a key={c.id} href="#products" onClick={() => select(c.id)} aria-current={view === c.id ? 'location' : undefined} className={`group overflow-hidden rounded-lg border bg-[#fffaf2] shadow-[0_1px_3px_rgba(42,29,10,0.08)] transition-colors ${view === c.id ? 'border-[#b9822b]' : 'border-line hover:border-[#b9822b]'}`}>
            <Photo key={c.image} src={c.image} alt="" className="block h-[88px] w-full object-cover sm:h-[92px]" />
            <span className="flex min-h-11 items-center justify-between gap-2 px-3 py-2 text-[12px] font-extrabold leading-tight sm:text-[13px]">
              <span className="min-w-0">{c.title}</span>
              <Icon name="arrow" className="size-4 shrink-0 text-[#9a6a12] transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>)}
        </section>

        <section ref={catalog} id="products" tabIndex={-1} className="mt-8 scroll-mt-5">
          <div className="mb-5 flex items-center gap-3 sm:gap-6">
            <span className="h-px grow bg-line" /><h1 className="flex max-w-[85%] items-center gap-2 text-center font-display text-2xl font-bold break-words sm:text-3xl"><span aria-hidden="true" className="text-bronze">✦</span><span className="min-w-0">{label}</span></h1><span className="h-px grow bg-line" />
          </div>
          {list.length > 0 ? <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5">
            {list.map(p => <article key={p.id} className="relative flex flex-col overflow-hidden rounded-xl border border-line">
              <Photo key={p.image} src={p.image} alt={p.name} className="block h-36 w-full bg-paper object-contain sm:h-44" />
              <button className={`${iconButton} absolute! top-2 right-2 bg-white ${favorites.includes(p.id) ? 'bg-[#fff0cd] text-bronze' : ''}`} aria-label={`${p.name} : favori`} aria-pressed={favorites.includes(p.id)} onClick={() => { const next = favorites.includes(p.id) ? favorites.filter(id => id !== p.id) : [...favorites, p.id]; setFavorites(next); try { localStorage.setItem('naya-favorites', JSON.stringify(next)) } catch {} }}><Icon name="heart" /></button>
              <div className="flex grow flex-col gap-1 px-3 py-3 sm:px-4">
                <h2 className="text-sm font-bold">{p.name}</h2>
                <p className="text-sm text-[#64594c]">{p.stock > 0 ? 'En stock' : 'Stock à confirmer'}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-1 pt-1"><strong className="text-bronze">{money(p.price)}</strong>
                  <button disabled={!ready || (cart[p.id] || 0) >= Math.min(99, p.stock)} aria-label={`Ajouter ${p.name} au panier`} className="grid size-11 cursor-pointer place-items-center rounded-full bg-[#fff0cd] hover:bg-gold disabled:cursor-not-allowed disabled:opacity-60" onClick={() => changeQty(p.id, 1)}><Icon name="bag" /></button>
                </div>
              </div>
            </article>)}
          </div> : <div className="rounded-xl border border-line bg-paper p-6 text-center">
            <p>{view === 'Favoris' ? "Vous n’avez pas encore de favoris." : view === 'Promotions' ? "Il n’y a pas de promotion en cours." : 'Aucun produit ne correspond à cette sélection.'}</p>
            <button className="mt-3 min-h-11 cursor-pointer rounded-full border border-line px-4 text-sm font-bold hover:bg-white" onClick={() => select('Accueil')}>Voir tous les produits</button>
          </div>}
        </section>
        <section id="services" aria-label="Nos services" className="mt-8">{serviceTiles}</section>
        </div>
      </main>

      <footer className="border-t-2 border-[#d7ab56] bg-[#171411] text-[#f4e9d7]">
        <div className={wrap}>
          <div className="grid gap-8 py-9 sm:grid-cols-2 lg:grid-cols-[1.15fr_0.85fr_0.9fr_1.2fr] lg:gap-8 lg:py-12">
            <div>
              <Brand footer onClick={() => select('Accueil')} />
              <p className="mt-4 max-w-60 text-sm leading-relaxed text-[#decfb9]">Tout ce que vous aimez, au même endroit.</p>
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-gold"><Icon name="pin" className="size-4" /> Sénégal</p>
            </div>
            <nav aria-label="Rayons" className="text-sm">
              <h2 className="mb-1 font-bold text-gold">La boutique</h2>
              {categories.map(c => <a key={c.id} className="flex min-h-11 items-center hover:text-gold hover:underline" href="#products" onClick={() => select(c.id)}>{c.title}</a>)}
            </nav>
            <nav aria-label="Assistance" className="text-sm">
              <h2 className="mb-1 font-bold text-gold">Infos utiles</h2>
              <a className="flex min-h-11 items-center hover:text-gold hover:underline" href="#services">Livraison et paiement</a>
              <a className="flex min-h-11 items-center hover:text-gold hover:underline" href="#contact">Contacter la boutique</a>
              <button className="flex min-h-11 cursor-pointer items-center hover:text-gold hover:underline" onClick={() => show('Mon panier')}>Mon panier</button>
            </nav>
            <div id="contact" className="self-start rounded-2xl border border-[#635039] bg-[#231d16] p-5">
              <h2 className="font-display text-xl font-bold text-white">On vous aide ?</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#decfb9]">Une question sur un produit ou une commande ? Écrivez-nous sur WhatsApp.</p>
              <a className={`${goldButton} mt-4`} href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><Icon name="chat" className="size-4" /> Écrire sur WhatsApp</a>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-[#52432f] py-3 text-sm text-[#decfb9]">
            <p>© {new Date().getFullYear()} Naya Market</p>
            <div className="flex flex-wrap items-center gap-x-5">
              <a href="#accueil" className="inline-flex min-h-11 items-center gap-2 font-bold text-gold hover:underline">Retour en haut <Icon name="up" className="size-4" /></a>
            </div>
          </div>
        </div>
      </footer>

      <span className="sr-only" role="status">{count} article{count === 1 ? '' : 's'} dans le panier.</span>
      <dialog ref={dialog} aria-labelledby="panel-title" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md bg-white p-0 text-ink shadow-2xl backdrop:bg-black/55">
        <div className="flex min-h-full flex-col p-5 sm:p-7">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-3">
            <h2 id="panel-title" className="font-display text-2xl font-bold">{panel}</h2>
            <button aria-label="Fermer" className={iconButton} onClick={() => dialog.current?.close()}><Icon name="close" /></button>
          </div>
          {panel === 'Menu' && <nav aria-label="Navigation mobile" className="grid gap-2">
            {[...nav, { id: 'Favoris', name: 'Favoris' }].map(item => <a key={item.id} href={item.id === 'Accueil' ? '#accueil' : '#products'} onClick={() => select(item.id)} aria-current={view === item.id ? 'location' : undefined} className={`flex min-h-11 items-center rounded-full px-4 text-sm font-bold ${view === item.id ? 'bg-ink text-white' : 'bg-paper hover:bg-[#f4ebdc]'}`}>{item.name}</a>)}
            <button className="min-h-11 cursor-pointer rounded-full bg-paper px-4 text-left text-sm font-bold hover:bg-[#f4ebdc]" onClick={() => setPanel('Mon compte')}>Mon compte</button>
          </nav>}
          {panel === 'Recherche' && <form className="grid gap-3" onSubmit={event => {
            event.preventDefault()
            const term = draft.trim()
            setQuery(term)
            select(term ? 'Recherche' : 'Accueil')
            catalog.current?.scrollIntoView()
            catalog.current?.focus({ preventScroll: true })
          }}>
            <label htmlFor="search" className="text-sm font-bold">Rechercher un produit</label>
            <input id="search" type="search" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Ex. parfum, sac…" className="min-h-11 rounded-full border border-[#b5a897] px-4 text-base" />
            <button className={`${goldButton} cursor-pointer`}><Icon name="search" /> Rechercher</button>
          </form>}
          {panel === 'Mon compte' && <div>
            <a href="#products" className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-bold hover:bg-paper" onClick={() => select('Favoris')}><Icon name="heart" /> Voir mes favoris</a>
            <div className="rounded-xl bg-paper p-4 text-sm leading-6">La création de compte et le suivi personnel des commandes nécessitent un serveur. Sur cette version GitHub Pages, le panier est conservé sur cet appareil et les commandes sont envoyées directement à Naya Market par WhatsApp.</div>
          </div>}
          {panel === 'Mon panier' && <>
            {cartLines(cart).some(item => !products.some(p => p.id === item.id)) && <div className="my-2 text-sm">
              <p>Un article n’est plus au catalogue.</p>
              <button className="min-h-11 underline" onClick={() => {
                const next = Object.fromEntries(cartProducts.map(p => [p.id, cart[p.id]]))
                setCart(next)
                persist(next)
              }}>Retirer les articles indisponibles</button>
            </div>}
            {cartProducts.length ? <ul>{cartProducts.map(p => <li key={p.id} className="border-b border-line py-3">
              <div className="flex justify-between gap-3 text-sm font-bold"><span>{p.name}</span><span className="shrink-0 text-bronze">{money(p.price * cart[p.id])}</span></div>
              {p.stock < cart[p.id] && <p className="mt-1 text-sm text-red-800">Quantité disponible : {p.stock}</p>}
              <div className="mt-2 flex items-center gap-2"><button className={iconButton} aria-label={`Retirer une unité : ${p.name}`} onClick={() => changeQty(p.id, -1)}><Icon name="minus" /></button><span>{cart[p.id]}</span><button disabled={cart[p.id] >= Math.min(99, p.stock)} className={`${iconButton} disabled:opacity-60`} aria-label={`Ajouter une unité : ${p.name}`} onClick={() => changeQty(p.id, 1)}><Icon name="plus" /></button></div>
            </li>)}</ul> : <p>Votre panier est vide.</p>}
            <div className="mt-auto pt-6">
              <div className="flex justify-between gap-3 font-bold"><span>Sous-total</span><span className="text-bronze">{money(total)}</span></div>
              <p className="my-3 text-sm text-[#64594c]">La boutique confirmera les frais de livraison, la disponibilité et le paiement. Aucun paiement n’est prélevé en ligne.</p>
              {count > 0 && (cartProducts.some(p => p.stock < cart[p.id]) ? <p className="text-sm font-bold">Ajustez les quantités avant de commander.</p> : <Checkout items={cartProducts.map(p => ({ name: p.name, quantity: cart[p.id], unitPrice: p.price }))} total={total} />)}
            </div>
          </>}
        </div>
      </dialog>
    </div>
  )
}

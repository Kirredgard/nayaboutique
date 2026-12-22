import { useEffect, useRef, useState, type FormEvent } from 'react'
import catalog from './catalog.json'

const categoryDetails: Record<string, string> = {
  mode: 'Robes, ensembles, pantalons et chemises.',
  beaute: 'Parfums, maquillage et soins du corps.',
  accessoires: 'Montres, bijoux, sacs et autres accessoires.',
  'sous-vetements': 'Lingerie et sous-vêtements.',
  maison: 'Décoration, serviettes et accessoires pour la maison.',
}
const categories = catalog.categories.map(category => ({ ...category, name: category.title, detail: categoryDetails[category.id] }))

type CatalogProduct = { id: string; category: string; name: string; price: number; stock: number; image: string | null; promoPrice?: number; promoEndsAt?: string; fresh?: boolean; best?: boolean; popular?: boolean }
type Product = CatalogProduct & { old?: number }
const products: Product[] = (catalog.products as CatalogProduct[]).map(product => {
  const ends = product.promoEndsAt ? Date.parse(product.promoEndsAt) : Infinity
  const price = product.promoPrice
  return price !== undefined && price >= 0 && price < product.price && Date.now() < ends
    ? { ...product, old: product.price, price }
    : product
})
const restore = (key: string): unknown => {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') } catch { return null }
}
function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Keep state usable if browser storage is unavailable. */ }
}

const tabs = [
  { id: 'nouveautes', name: 'Nos nouveautés', filter: (p: Product) => p.fresh },
  { id: 'meilleures-ventes', name: 'Meilleures ventes', filter: (p: Product) => p.best },
  { id: 'populaires', name: 'Produits populaires', filter: (p: Product) => p.popular },
  { id: 'promotions', name: 'Nos promotions', filter: (p: Product) => p.old },
]

const icons = {
  search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></>,
  heart: <path d="M20.8 8.5c0 5-8.8 9.8-8.8 9.8S3.2 13.5 3.2 8.5a4.5 4.5 0 0 1 8.8-1.2 4.5 4.5 0 0 1 8.8 1.2Z"/>,
  bag: <><path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  chevron: <path d="m9 6 6 6-6 6"/>,
  spark: <><path d="M12 2c.7 6.2 3.8 9.3 10 10-6.2.7-9.3 3.8-10 10C11.3 15.8 8.2 12.7 2 12c6.2-.7 9.3-3.8 10-10Z"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  plus: <path d="M5 12h14m-7-7v14"/>,
  minus: <path d="M5 12h14"/>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-4 4 3 3-4 5 5"/></>,
  truck: <><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7"/><circle cx="7" cy="18" r="2" fill="var(--color-ink)"/><circle cx="17" cy="18" r="2" fill="var(--color-ink)"/></>,
  card: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-14 5h3"/></>,
  gift: <><path d="M4 10h16v4H4zm2 4v7h12v-7m-6-4v11M12 10H8.5A2.5 2.5 0 1 1 11 7.5ZM12 10h3.5A2.5 2.5 0 1 0 13 7.5Z"/></>,
  pause: <path d="M9 5v14m6-14v14" strokeWidth="2.5"/>,
  play: <path d="m8 5 11 7-11 7Z" fill="currentColor"/>,
  pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  phone: <path d="m7 3 3 5-2 2a13 13 0 0 0 6 6l2-2 5 3-1 4C11 21 3 13 3 4l4-1Z"/>,
  up: <path d="M12 20V4m-6 6 6-6 6 6"/>,
}

function Icon({ name, size = 20, filled = false }: { name: keyof typeof icons; size?: number; filled?: boolean }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{icons[name]}</svg>
}

function Photo({ src, desktop, alt = '', className = '', eager = false }: { src: string | null; desktop?: string; alt?: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  const media = `${import.meta.env.BASE_URL}naya/`
  return failed || !src
    ? <div role={alt ? 'img' : undefined} aria-label={alt ? `Photo indisponible : ${alt}` : undefined} className={`grid place-items-center bg-tint text-wine ${className}`}><Icon name="image" size={30}/></div>
    : <picture className="contents">{desktop && <source media="(min-width: 768px)" srcSet={`${media}${desktop}`}/>}<img src={`${media}${src}`} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} className={className}/></picture>
}

const wrap = 'w-full px-4 sm:px-7 lg:px-[clamp(2rem,3.5vw,5rem)]'
const primary = 'inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-wine px-6 text-sm font-bold text-white hover:bg-wine-dark'
const iconButton = 'relative inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-tint'
const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} FCFA`
const discount = (p: Product) => p.old ? Math.round((1 - p.price / p.old) * 100) : 0
const maxDiscount = Math.max(0, ...products.map(discount))
const categoryUrl = (id: string) => `#/categorie/${id}`
const categoryLabel = (id: string) => categories.find(category => category.id === id)?.name
const readRoute = () => window.location.hash.replace(/^#/, '') || '/'

const serviceMessages = [
  { icon: 'truck', text: 'Livraison partout au Sénégal et dans la diaspora' },
  { icon: 'card', text: 'Paiement à la livraison' },
  { icon: 'gift', text: 'Livraison offerte dès 25 000 FCFA' },
] as const

function ServiceBanner() {
  const [paused, setPaused] = useState(false)
  const items = serviceMessages.map(({ icon, text }) => <li key={icon} className="flex items-center gap-2"><span className="shrink-0 text-[#edc267]"><Icon name={icon} size={17}/></span>{text}</li>)

  return <aside aria-label="Livraison et paiement" className="relative z-10 border-b border-[#54412a] bg-ink text-sm font-medium text-cream">
    <ul className={`${paused ? 'flex' : 'sr-only motion-reduce:not-sr-only motion-reduce:flex'} min-h-9 flex-wrap items-center justify-center gap-x-8 gap-y-1 py-2 pr-12 pl-4 motion-reduce:pr-4`}>{items}</ul>
    {!paused && <div aria-hidden="true" className="mr-11 h-9 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_22px,black_calc(100%_-_22px),transparent)] motion-reduce:hidden">
      <div className="flex w-max motion-safe:animate-[service-ticker_30s_linear_infinite]">
        {[0, 1].map(copy => <ul key={copy} className="flex min-h-9 min-w-[calc(100vw_-_44px)] shrink-0 items-center justify-around gap-10 px-5 whitespace-nowrap">{items}</ul>)}
      </div>
    </div>}
    <button type="button" aria-label="Suspendre le défilement du bandeau" aria-pressed={paused} onClick={() => setPaused(value => !value)} className="group absolute top-0 right-0 grid size-11 place-items-center pb-2 text-[#edc267] focus-visible:outline-offset-[-4px] motion-reduce:hidden"><span className="grid size-7 place-items-center rounded-full group-hover:bg-[#372b1d]"><Icon name={paused ? 'play' : 'pause'} size={16}/></span></button>
  </aside>
}

function Wordmark({ footer = false }: { footer?: boolean }) {
  return <span className={`inline-flex items-center gap-2 whitespace-nowrap font-display font-semibold tracking-[-.04em] ${footer ? 'text-xl' : 'text-xl sm:gap-3 sm:text-[27px]'}`}><Photo src="logo.webp" eager className={footer ? 'size-11 rounded object-contain' : 'size-11 rounded object-contain sm:size-12'}/><span>Naya <span className={footer ? 'text-[#edc267]' : 'text-wine'}>Market</span></span></span>
}

function SectionTitle({ label, title, description }: { label: string; title: string; description: string }) {
  return <div className="mb-8 text-center">
    <div className="mb-2 flex items-center justify-center gap-3 text-sm font-bold uppercase tracking-[.19em] text-wine"><span className="h-px w-6 bg-gold-line"/>{label}<span className="h-px w-6 bg-gold-line"/></div>
    <h2 className="font-display text-4xl leading-tight tracking-[-.035em] sm:text-[44px]">{title}</h2>
    <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{description}</p>
  </div>
}

function ProductCard({ product, saved, toggle, add }: { product: Product; saved: boolean; toggle: () => void; add: () => void }) {
  return <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white">
    <div className="relative aspect-[4/4.25] overflow-hidden bg-tint">
      <Photo key={product.image} src={product.image} alt={product.name} className="size-full object-cover object-center"/>
      {product.old ? <span className="absolute top-3 left-3 rounded-full bg-wine px-2.5 py-1 text-xs font-bold text-white">−{discount(product)} %</span> : product.fresh && <span className="absolute top-3 left-3 rounded-full bg-tint px-2.5 py-1 text-xs font-bold text-wine-dark">Nouveau</span>}
      <button type="button" onClick={toggle} aria-pressed={saved} aria-label={`${saved ? 'Retirer des' : 'Ajouter aux'} favoris : ${product.name}`} className={`${iconButton} absolute top-2 right-2 bg-white text-wine shadow-sm`}><Icon name="heart" filled={saved}/></button>
    </div>
    <div className="flex flex-1 flex-col items-start p-3 sm:p-4">
      <p className="text-sm text-muted">{categoryLabel(product.category)}</p>
      <h3 className="mt-1 font-display text-xl leading-tight">{product.name}</h3>
      <p className="mt-2 mb-4 flex flex-wrap items-center gap-x-2 text-sm"><strong className="text-wine">{money(product.price)}</strong>{product.old && <del className="text-muted">{money(product.old)}</del>}</p>
      <button type="button" disabled={product.stock < 1} onClick={add} className="mt-auto flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-gold-line px-2 py-2 text-center text-sm font-bold text-wine-dark hover:bg-cream disabled:cursor-not-allowed disabled:bg-cream"><Icon name="bag" size={16}/>{product.stock > 0 ? 'Ajouter au panier' : 'Épuisé'}</button>
    </div>
  </article>
}

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [tab, setTab] = useState(tabs[0].id)
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = restore('naya-favorites')
    return Array.isArray(saved) ? products.filter(p => saved.includes(p.id)).map(p => p.id) : []
  })
  const [cart, setCart] = useState<Record<string, number>>(() => {
    const saved = restore('naya-guest-cart')
    if (!Array.isArray(saved)) return {}
    return Object.fromEntries(products.flatMap(p => {
      const line = saved.find(row => row?.id === p.id && Number.isSafeInteger(row.quantity) && row.quantity > 0)
      return line && p.stock > 0 ? [[p.id, Math.min(line.quantity, p.stock)]] : []
    }))
  })
  const [panel, setPanel] = useState<'cart' | 'search' | null>(null)
  const [search, setSearch] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const modal = useRef<HTMLDialogElement>(null)
  const header = useRef<HTMLElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const mainHeading = useRef<HTMLHeadingElement>(null)
  const routeChanged = useRef(false)
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => save('naya-favorites', favorites), [favorites])
  useEffect(() => save('naya-guest-cart', products.filter(p => cart[p.id] > 0).map(p => ({ id: p.id, quantity: cart[p.id] }))), [cart])

  useEffect(() => {
    const update = () => {
      routeChanged.current = true
      setRoute(readRoute())
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useEffect(() => {
    if (!routeChanged.current) return
    routeChanged.current = false
    if (route === '/#produits') {
      const section = document.getElementById('produits')
      section?.focus({ preventScroll: true })
      section?.scrollIntoView()
    } else if (route === '/#collections') {
      const section = document.getElementById('collections')
      section?.focus({ preventScroll: true })
      section?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
      mainHeading.current?.focus({ preventScroll: true })
    }
  }, [route])

  useEffect(() => {
    const dialog = modal.current
    if (panel && dialog && !dialog.open) dialog.showModal()
    if (panel === 'search') searchInput.current?.focus()
    if (!panel && dialog?.open) dialog.close()
  }, [panel])

  useEffect(() => {
    if (!announcement) return
    const timer = window.setTimeout(() => setAnnouncement(''), 3500)
    return () => window.clearTimeout(timer)
  }, [announcement])

  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0)
  const total = products.reduce((sum, product) => sum + (cart[product.id] || 0) * product.price, 0)
  const currentCategory = categories.find(category => route === `/categorie/${category.id}`)
  const promo = route === '/promotions'
  const savedOnly = route === '/favoris'
  const searching = route.startsWith('/recherche')
  const keyword = searching ? new URLSearchParams(route.split('?')[1]).get('q') ?? '' : ''
  const home = route === '/' || route === '/#produits' || route === '/#collections'
  const normalize = (str: string) => str.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('fr')
  const matches = products.filter(product => currentCategory ? product.category === currentCategory.id : promo ? Boolean(product.old) : savedOnly ? favorites.includes(product.id) : searching ? normalize(`${product.name} ${categoryLabel(product.category)}`).includes(normalize(keyword)) : true)
  const title = currentCategory?.name ?? (promo ? 'Nos promotions' : savedOnly ? 'Mes favoris' : searching ? 'Résultats de recherche' : 'Tous les produits')
  const updateQty = (product: Product, delta: number) => setCart(prev => ({ ...prev, [product.id]: Math.max(0, Math.min(product.stock, (prev[product.id] || 0) + delta)) }))
  const selection = products.filter(tabs.find(item => item.id === tab)!.filter)
  const drawProducts = (list: Product[]) => <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
    {list.map(product => <ProductCard key={product.id} product={product} saved={favorites.includes(product.id)} toggle={() => setFavorites(prev => prev.includes(product.id) ? prev.filter(id => id !== product.id) : [...prev, product.id])} add={() => {
      const qty = cart[product.id] || 0
      if (qty >= product.stock) {
        setAnnouncement(`Quantité disponible atteinte : ${product.name}.`)
        return
      }
      updateQty(product, 1)
      setAnnouncement(`${product.name} : ${qty + 1} dans le panier.`)
    }}/>)}
  </div>

  function submitSearch(event: FormEvent) {
    event.preventDefault()
    if (!search.trim()) return
    window.location.hash = `/recherche?q=${encodeURIComponent(search.trim())}`
    setPanel(null)
  }

  return <>
    <a href="#main-content" onClick={event => { event.preventDefault(); mainHeading.current?.focus(); }} className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Aller au contenu</a>
    <ServiceBanner/>
    <header ref={header} tabIndex={-1} className="border-b border-line bg-paper">
      <div className={`${wrap} flex min-h-16 items-center justify-between gap-1`}>
        <a href="#/" aria-label="Naya Market, accueil"><Wordmark/></a>
        <div className="flex items-center gap-0.5 sm:gap-2">
          <button type="button" className={iconButton} aria-label="Rechercher" aria-haspopup="dialog" onClick={() => setPanel('search')}><Icon name="search" size={22}/></button>
          <a href="#/favoris" className={iconButton} aria-label={`Mes favoris (${favorites.length})`} aria-current={savedOnly ? 'page' : undefined}><Icon name="heart" size={22}/>{favorites.length > 0 && <span className="absolute top-0 right-0 min-w-5 rounded-full bg-wine px-1 text-center text-xs leading-5 text-white">{favorites.length}</span>}</a>
          <button type="button" className={iconButton} aria-label={`Panier (${count})`} aria-haspopup="dialog" onClick={() => setPanel('cart')}><Icon name="bag" size={22}/><span className="absolute top-0 right-0 min-w-[18px] rounded-full bg-wine px-1 text-center text-xs leading-[18px] text-white">{count}</span></button>
        </div>
      </div>
      <nav aria-label="Navigation principale" className="border-t border-line/70">
        <div className={`${wrap} flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-7 lg:gap-x-9`}>
          <a href="#/" aria-current={home ? 'page' : undefined} className={`inline-flex min-h-12 items-center border-b-2 text-sm font-bold ${home ? 'border-wine text-wine' : 'border-transparent hover:text-wine'}`}>Accueil</a>
          {categories.map(category => <a key={category.id} href={categoryUrl(category.id)} aria-current={currentCategory === category ? 'page' : undefined} className={`inline-flex min-h-12 items-center border-b-2 text-sm font-medium ${currentCategory === category ? 'border-wine text-wine' : 'border-transparent hover:text-wine'}`}>{category.name}</a>)}
          <a href="#/promotions" aria-current={promo ? 'page' : undefined} className={`inline-flex min-h-12 items-center gap-1.5 border-b-2 text-sm font-bold text-wine ${promo ? 'border-wine' : 'border-transparent hover:border-wine'}`}><Icon name="spark" size={14}/> Promotions</a>
        </div>
      </nav>
    </header>

    <main id="main-content">
      {home ? <>
          <section aria-labelledby="hero-title" className="relative isolate w-full overflow-hidden bg-[#f5e5d1] md:flex md:min-h-[clamp(320px,29vw,460px)] md:items-center">
            <Photo src="hero-mobile.jpg" desktop="hero-desktop.jpg" eager className="aspect-[1.85] w-full object-cover object-center md:absolute md:inset-0 md:-z-20 md:aspect-auto md:h-full md:object-[60%_center]"/>
            <div className="pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,#f5e5d1_0%,#f5e5d1e8_28%,#f5e5d17a_42%,transparent_57%)] md:block"/>
            <div className={`${wrap} relative py-6 md:max-w-[58%] md:py-8`}>
              <p className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[.15em] text-wine-dark"><Icon name="spark" size={16}/> Mode, beauté & art de vivre</p>
              <h1 id="hero-title" ref={mainHeading} tabIndex={-1} className="font-display text-[38px] leading-[1.08] tracking-[-.055em] sm:text-[47px] lg:text-[61px]">Tout ce que vous aimez, <em className="block font-normal text-wine">au même endroit.</em></h1>
              <p className="mt-5 max-w-[373px] text-[15px] leading-relaxed text-ink sm:text-base">Mode, beauté, accessoires et essentiels du quotidien à découvrir chez Naya Market.</p>
              <a href="#/#collections" className={`${primary} mt-6`}>Découvrir la boutique <Icon name="arrow" size={17}/></a>
            </div>
          </section>

        <section id="collections" tabIndex={-1} className={`${wrap} scroll-mt-5 pt-13 pb-14 sm:pt-15 sm:pb-17`}>
          <SectionTitle label="Nos collections" title="Explorez nos univers" description="Cinq univers pour trouver ce qui vous ressemble."/>
          <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-5">
            {categories.map(category => <a href={categoryUrl(category.id)} key={category.id} className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white hover:border-gold-line">
              <div className="aspect-[1.18] overflow-hidden bg-tint"><Photo src={category.image} className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.045]"/></div>
              <div className="relative flex flex-1 flex-col p-3 sm:p-4">
                <h3 className="font-display text-[19px] font-semibold leading-tight tracking-[-.025em]">{category.name}</h3>
                <p className="mt-1 mb-3 text-sm leading-snug text-muted">{category.detail}</p>
                <span className="mt-auto flex items-center gap-2 text-sm font-bold text-wine">Explorer <Icon name="arrow" size={15}/></span>
              </div>
            </a>)}
          </div>
        </section>

        <section id="produits" tabIndex={-1} className="scroll-mt-5 border-y border-line/65 bg-cream py-13 sm:py-16">
          <div className={wrap}>
            <SectionTitle label="La sélection Naya" title="Les essentiels de la boutique" description="Retrouvez ici les dernières arrivées, les articles les plus appréciés et les offres en cours."/>
            <div role="tablist" aria-label="Sélections de produits" className="mb-7 flex flex-wrap justify-center gap-2">
              {tabs.map((item, index) => <button key={item.id} ref={el => { tabButtons.current[index] = el }} type="button" role="tab" id={`tab-${item.id}`} aria-selected={tab === item.id} aria-controls="product-panel" tabIndex={tab === item.id ? 0 : -1} onClick={() => setTab(item.id)} onKeyDown={event => {
                const indexByKey: Record<string, number> = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 }
                const next = indexByKey[event.key]
                if (next === undefined) return
                event.preventDefault()
                setTab(tabs[next].id)
                tabButtons.current[next]?.focus()
              }} className={`min-h-11 rounded-full border px-4 text-sm font-bold sm:px-5 ${tab === item.id ? 'border-wine bg-wine text-white' : 'border-line bg-white text-ink hover:border-wine hover:text-wine'}`}>{item.name}</button>)}
            </div>
            <div role="tabpanel" id="product-panel" aria-labelledby={`tab-${tab}`}>{selection.length ? drawProducts(selection) : <p className="rounded-xl border border-line bg-white px-5 py-9 text-center text-muted">{tab === 'promotions' ? 'Aucune promotion en cours.' : 'Aucun article dans cette sélection pour le moment.'}</p>}</div>
            <div className="mt-7 text-center"><a href="#/boutique" className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-bold text-wine underline underline-offset-4">Voir tous les produits <Icon name="arrow" size={17}/></a></div>
          </div>
        </section>

          <section className="grid w-full overflow-hidden bg-tint md:grid-cols-[1.1fr_1fr]">
            <div className={`${wrap} py-8 sm:py-12`}>
              <p className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[.16em] text-wine-dark"><Icon name="spark" size={16}/> Offres du moment</p>
              <h2 className="font-display text-4xl leading-tight tracking-[-.05em] sm:text-[53px]">{maxDiscount > 0 ? <>Jusqu’à <em className="text-wine">−{maxDiscount} %</em></> : 'Les offres Naya Market'}</h2>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">{maxDiscount > 0 ? 'Des prix doux sur une sélection de produits.' : 'Aucune promotion n’est en cours. Retrouvez les prochaines offres sur cette page.'}</p>
              <a className={`${primary} mt-6`} href="#/promotions">{maxDiscount > 0 ? 'Profiter de l’offre' : 'Voir les promotions'} <Icon name="arrow" size={17}/></a>
            </div>
            <Photo src="categories/beaute.jpg" className="h-56 w-full object-cover object-[center_55%] md:h-full md:max-h-[338px]"/>
          </section>
      </> : <div className={`${wrap} min-h-[62vh] pt-7 pb-16`}>
        <nav aria-label="Fil d’Ariane" className="mb-6 flex items-center gap-2 text-sm text-muted"><a href="#/" className="inline-flex min-h-11 items-center text-wine underline-offset-4 hover:underline">Accueil</a><Icon name="chevron" size={14}/><span aria-current="page">{title}</span></nav>
        <section className="mb-8 rounded-2xl bg-tint px-5 py-9 text-center sm:py-12">
          <p className="mb-2 text-sm font-bold uppercase tracking-[.16em] text-wine">{currentCategory ? 'Nos collections' : 'La boutique'}</p>
          <h1 ref={mainHeading} tabIndex={-1} className="font-display text-4xl tracking-[-.035em] sm:text-5xl">{title}</h1>
          <p className="mt-3 text-[15px] text-muted">{currentCategory?.detail ?? (promo ? (maxDiscount > 0 ? `Jusqu’à −${maxDiscount} % sur une sélection de produits.` : 'Les offres de Naya Market.') : savedOnly ? 'Retrouvez les articles enregistrés dans ce navigateur.' : searching ? `Recherche : « ${keyword} »` : 'Retrouvez tous les articles de Naya Market.')}</p>
        </section>
        <p className="mb-4 text-sm font-medium text-muted">{matches.length} {matches.length === 1 ? 'produit' : 'produits'}</p>
        {matches.length ? drawProducts(matches) : <div className="rounded-xl border border-line bg-white px-5 py-10 text-center"><p className="text-muted">{savedOnly ? 'Vous n’avez pas encore de favoris.' : promo ? 'Aucune promotion en cours.' : searching ? 'Aucun produit ne correspond à votre recherche.' : currentCategory ? 'Aucun produit n’est encore disponible dans cette catégorie.' : 'Aucun produit n’est encore disponible dans le catalogue.'}</p><a className={`${primary} mt-4`} href="#/#collections">Découvrir les catégories <Icon name="arrow" size={17}/></a></div>}
      </div>}
    </main>

    <footer className="border-t-2 border-[#d7ab56] bg-ink text-[#f4e9d7]">
      <div className={wrap}>
        <div className="grid gap-x-8 gap-y-3 py-4 md:grid-cols-[1fr_1.2fr_auto] md:items-start">
          <div><a href="#/" aria-label="Naya Market, accueil" className="inline-flex min-h-11 items-center"><Wordmark footer/></a><p className="mt-1 text-sm text-[#decfb9]">Tout ce que vous aimez, au même endroit.</p></div>
          <nav aria-label="Pied de page" className="flex flex-wrap items-center gap-x-5 text-sm font-semibold">
            <a href="#/#collections" className="inline-flex min-h-11 items-center hover:text-[#edc267] hover:underline">Nos collections</a>
            <a href="#/boutique" className="inline-flex min-h-11 items-center hover:text-[#edc267] hover:underline">La boutique</a>
            <a href="#/promotions" className="inline-flex min-h-11 items-center hover:text-[#edc267] hover:underline">Promotions</a>
            <button type="button" onClick={() => setPanel('cart')} aria-haspopup="dialog" className="inline-flex min-h-11 items-center hover:text-[#edc267] hover:underline">Mon panier</button>
          </nav>
          <address className="text-sm not-italic">
            <p className="flex items-center gap-2"><span className="text-[#edc267]"><Icon name="pin" size={16}/></span><span><strong>Adresse :</strong> Sénégal · adresse précise à confirmer</span></p>
            <a href="tel:+221776473938" className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#edc267] hover:underline"><Icon name="phone" size={16}/>+221 77 647 39 38</a>
          </address>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-[#52432f] text-sm text-[#decfb9]">
          <p>© {new Date().getFullYear()} Naya Market</p>
          <button type="button" onClick={() => { window.scrollTo(0, 0); header.current?.focus({ preventScroll: true }) }} className="inline-flex min-h-11 items-center gap-2 font-semibold text-[#edc267] hover:underline">Retour en haut <Icon name="up" size={16}/></button>
        </div>
      </div>
    </footer>

    <div role="status" className={announcement && !panel ? 'pointer-events-none fixed right-4 bottom-4 z-20 max-w-[calc(100%-2rem)] rounded-md bg-wine-dark px-4 py-3 text-sm font-bold text-white shadow-lg' : 'sr-only'}>{announcement}</div>
    <dialog ref={modal} aria-labelledby="panel-title" onClose={() => setPanel(null)} className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-line bg-paper p-5 text-ink shadow-xl backdrop:bg-[#2d2024]/45 sm:p-7">
      <div className="mb-4 flex items-center justify-between gap-5">
        <h2 id="panel-title" className="font-display text-3xl">{panel === 'search' ? 'Rechercher un produit' : `Mon panier (${count})`}</h2>
        <button type="button" onClick={() => setPanel(null)} className={iconButton} aria-label="Fermer"><Icon name="close"/></button>
      </div>
      {panel === 'search' ? <form onSubmit={submitSearch}>
        <label htmlFor="query" className="mb-2 block text-sm font-bold">Nom du produit ou catégorie</label>
        <input ref={searchInput} required type="search" id="query" value={search} onChange={event => setSearch(event.target.value)} placeholder="Ex. parfum, sac, robe…" className="min-h-12 w-full rounded-md border border-gold-line bg-white px-3 text-base"/>
        <button className={`${primary} mt-4`} type="submit"><Icon name="search" size={18}/> Rechercher</button>
      </form> : <>
        {count === 0 ? <p className="py-4 text-muted">Votre panier est vide.</p> : <ul className="divide-y divide-line">
          {products.filter(product => cart[product.id] > 0).map(product => <li key={product.id} className="flex flex-wrap items-center gap-3 py-3">
            <Photo src={product.image} className="h-16 w-14 rounded-md object-cover"/>
            <div className="min-w-30 flex-1"><p className="text-sm font-bold">{product.name}</p><p className="text-sm text-wine">{money(product.price * cart[product.id])}</p></div>
            <div className="flex items-center text-sm"><button type="button" className={iconButton} aria-label={`Retirer une unité : ${product.name}`} onClick={() => updateQty(product, -1)}><Icon name="minus" size={16}/></button><span aria-label="Quantité">{cart[product.id]}</span><button type="button" disabled={cart[product.id] >= product.stock} className={`${iconButton} disabled:opacity-55`} aria-label={`Ajouter une unité : ${product.name}`} onClick={() => updateQty(product, 1)}><Icon name="plus" size={16}/></button></div>
          </li>)}
        </ul>}
        <div className="mt-4 flex justify-between gap-3 border-t border-line pt-4 font-bold"><span>Sous-total</span><span>{money(total)}</span></div>
        <p className="mt-4 text-sm text-muted">Votre panier est conservé dans ce navigateur. Le paiement en ligne n’est pas disponible.</p>
        <button type="button" onClick={() => setPanel(null)} className={`${primary} mt-4`}>Continuer mes achats</button>
      </>}
    </dialog>
  </>
}

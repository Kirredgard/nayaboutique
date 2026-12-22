'use client'

import { useState, type FormEvent } from 'react'
import { money, orderStates, paymentStates, type Account, type OrderSummary } from '@/lib/commerce'

export const field = 'grid gap-1.5 text-sm font-semibold'
export const input = 'min-h-11 rounded-lg border border-[#b5a897] bg-white px-3 py-2 text-base font-normal'
export const primary = 'inline-flex min-h-11 items-center justify-center rounded-full bg-gold px-5 text-sm font-bold text-ink hover:bg-[#f7d691] disabled:opacity-60'
export const secondary = 'inline-flex min-h-11 items-center justify-center rounded-full border border-line px-4 text-sm font-bold hover:bg-paper disabled:opacity-60'

export async function shopRequest<T>(body?: Record<string, unknown>): Promise<T> {
  const response = await fetch('/boutique-session', body ? {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Naya-Request': 'shop' }, body: JSON.stringify(body),
  } : { cache: 'no-store' })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Le service est temporairement indisponible.')
  return data as T
}

export function AccountPanel({ account, waiting, onSession }: { account: Account | null; waiting: boolean; onSession: (account: Account | null) => Promise<void> }) {
  const [signup, setSignup] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    setBusy(true)
    setError('')
    try {
      const values = event ? Object.fromEntries(new FormData(event.currentTarget)) : {}
      const result = await shopRequest<{ account: Account | null }>({ ...values, action: event ? (signup ? 'signup' : 'login') : 'logout' })
      await onSession(result.account)
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Réessayez dans quelques instants.') }
    finally { setBusy(false) }
  }
  if (waiting) return <p role="status">Chargement de votre compte…</p>
  return <div className="grid gap-4">
    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    {account ? <>
      <div className="rounded-xl bg-paper p-4"><p className="font-bold">Bonjour, {account.name}</p><p className="break-all text-sm">{account.email}</p></div>
      <h3 className="font-display text-xl font-bold">Mes commandes</h3>
      {account.orders.length ? <ul className="grid gap-3">{account.orders.map(order => <li key={order.id}><OrderCard order={order} /></li>)}</ul> : <p className="text-sm">Vous n’avez pas encore passé de commande.</p>}
      <button className={secondary} disabled={busy} onClick={() => void submit()}>Se déconnecter</button>
    </> : <>
      <p className="text-sm">Connectez-vous pour retrouver votre panier et suivre vos commandes.</p>
      <form onSubmit={submit} className="grid gap-3">
        {signup && <label className={field}>Nom complet<input className={input} autoComplete="name" name="name" required minLength={2} maxLength={100} /></label>}
        <label className={field}>Adresse e-mail<input className={input} autoComplete="email" type="email" name="email" maxLength={254} required /></label>
        <label className={field}>Mot de passe<input className={input} autoComplete={signup ? 'new-password' : 'current-password'} type="password" name="password" minLength={signup ? 8 : 1} maxLength={128} required /></label>
        <button className={primary} disabled={busy}>{busy ? 'Un instant…' : signup ? 'Créer mon compte' : 'Se connecter'}</button>
      </form>
      <button className={secondary} disabled={busy} onClick={() => { setSignup(!signup); setError('') }}>{signup ? 'J’ai déjà un compte' : 'Créer un compte'}</button>
    </>}
  </div>
}

export function OrderCard({ order }: { order: OrderSummary }) {
  return <div className="grid gap-2 rounded-xl border border-line bg-paper p-4 text-sm">
    <p className="break-all font-bold">{order.reference}</p>
    <p>{new Date(order.createdAt).toLocaleDateString('fr-SN', { timeZone: 'Africa/Dakar' })} · {orderStates[order.status]}</p>
    <ul>{order.lines.map((line, i) => <li key={i}>{line.quantity} × {line.name}</li>)}</ul>
    <p className="font-bold">{money(order.subtotal + (order.deliveryFee ?? 0))} · {paymentStates[order.payment]}</p>
    {order.deliveryFee == null && <p>Frais de livraison à confirmer.</p>}
    {order.tracking && <p>Suivi : {order.tracking}</p>}
  </div>
}

export function Checkout({ submitOrder }: { submitOrder: (values: Record<string, unknown>) => Promise<OrderSummary> }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [order, setOrder] = useState<OrderSummary | null>(null)
  if (order) return <div className="mt-4 grid gap-3"><p className="font-bold" role="status">Commande enregistrée !</p><OrderCard order={order} /></div>
  return <form className="mt-4 grid gap-3" onSubmit={async event => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try { setOrder(await submitOrder(values)) }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'La commande n’a pas pu être enregistrée.') }
    finally { setBusy(false) }
  }}>
    <label className={field}>Téléphone de livraison<input className={input} autoComplete="tel" name="phone" type="tel" required minLength={8} maxLength={24} /></label>
    <label className={field}>Adresse de livraison<textarea className={input} autoComplete="street-address" name="address" placeholder="Ville, quartier, rue et point de repère" required minLength={8} maxLength={300} /></label>
    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    <button className={primary} disabled={busy}>{busy ? 'Enregistrement…' : 'Envoyer ma commande'}</button>
  </form>
}

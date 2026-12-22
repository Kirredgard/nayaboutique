'use client'

import { useState, type FormEvent } from 'react'
import { money } from '@/lib/commerce'
import { WHATSAPP_NUMBER } from '@/lib/site-config'

const field = 'grid gap-1.5 text-sm font-semibold'
const input = 'min-h-11 rounded-lg border border-[#b5a897] bg-white px-3 py-2 text-base font-normal'
const primary = 'inline-flex min-h-11 w-full items-center justify-center rounded-full bg-gold px-5 text-sm font-bold text-ink hover:bg-[#f7d691]'

/** Static-host checkout: prepares a WhatsApp order message, without pretending to save it server-side. */
export function Checkout({ items, total }: { items: { name: string; quantity: number; unitPrice: number }[]; total: number }) {
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const phone = String(form.get('phone') || '').trim()
    const address = String(form.get('address') || '').trim()
    if (phone.length < 8 || address.length < 8) {
      setError('Veuillez renseigner un téléphone et une adresse valides.')
      return
    }
    const lines = items.map(item => `• ${item.quantity} × ${item.name} — ${money(item.quantity * item.unitPrice)}`).join('\n')
    const message = `Bonjour Naya Market, je souhaite commander :\n\n${lines}\n\nTotal estimé : ${money(total)}\nTéléphone : ${phone}\nAdresse de livraison : ${address}\n\nMerci de confirmer la disponibilité et les frais de livraison.`
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }
  return <form className="mt-4 grid gap-3" onSubmit={submit}>
    <label className={field}>Téléphone de livraison<input className={input} autoComplete="tel" name="phone" type="tel" required minLength={8} maxLength={24} /></label>
    <label className={field}>Adresse de livraison<textarea className={input} autoComplete="street-address" name="address" placeholder="Ville, quartier, rue et point de repère" required minLength={8} maxLength={300} /></label>
    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    <button className={primary} type="submit">Envoyer ma commande sur WhatsApp</button>
    <p className="text-xs leading-5 text-[#64594c]">Votre commande sera transmise à la boutique pour confirmation. Aucun paiement en ligne n'est effectué sur ce site.</p>
  </form>
}

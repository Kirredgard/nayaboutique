import { APIError } from 'payload'
import type { Order, User } from '@/payload-types'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'
import { parseCart, type Account, type OrderSummary } from '@/lib/commerce'

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
const fail = (error: string, status = 400) => json({ error }, status)
const text = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const emailOk = (email: string) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

function summary(o: Order): OrderSummary {
  return { id: String(o.id), reference: o.reference, status: o.status, payment: o.payment, subtotal: o.subtotal,
    deliveryFee: o.deliveryFee ?? null, tracking: o.tracking, createdAt: o.createdAt,
    lines: o.lines.map(({ name, quantity, unitPrice }) => ({ name, quantity, unitPrice })) }
}

async function account(user: User & { collection: 'users' }): Promise<Account> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'orders', user, overrideAccess: false, where: { customer: { equals: user.id } }, sort: '-createdAt', depth: 0, limit: 50 })
  return { name: user.name, email: user.email, cart: parseCart(user.cart) ?? [], orders: docs.map(summary) }
}

export async function GET() {
  try {
    const user = await appAuth.currentUser()
    return json({ account: user ? await account(user) : null })
  } catch { return fail('Le compte est temporairement indisponible.', 503) }
}

export async function POST(request: Request) {
  if (request.headers.get('x-naya-request') !== 'shop' || !request.headers.get('content-type')?.startsWith('application/json')) return fail('Requête refusée.', 403)
  const input = await request.json().catch(() => null)
  if (!input || typeof input !== 'object') return fail('Requête invalide.')
  try {
    if (input.action === 'logout') { await appAuth.logout(); return json({ account: null }) }
    const payload = await getPayloadClient()
    if (input.action === 'login' || input.action === 'signup') {
      const email = text(input.email).toLowerCase()
      const password = typeof input.password === 'string' ? input.password : ''
      const name = text(input.name)
      if (!emailOk(email) || !password || password.length > 128 || (input.action === 'signup' && (name.length < 2 || name.length > 100 || password.length < 8))) {
        return fail('Vérifiez votre nom, votre adresse e-mail et votre mot de passe (8 caractères minimum à l’inscription).')
      }
      if (input.action === 'signup') {
        try {
          await payload.create({ collection: 'users', overrideAccess: false, data: { email, name, password }, context: { shopSignup: true }, depth: 0 })
        } catch { return fail('Impossible de créer ce compte. Si vous êtes déjà inscrit, connectez-vous.', 409) }
      }
      try { return json({ account: await account(await appAuth.login(email, password)) }) }
      catch { return fail('Connexion impossible. Vérifiez vos identifiants ou réessayez dans quelques minutes.', 401) }
    }
    const user = await appAuth.currentUser()
    if (!user) return fail('Connectez-vous pour continuer.', 401)
    if (input.action === 'cart') {
      const cart = parseCart(input.lines)
      if (!cart) return fail('Le panier est invalide ou trop volumineux.')
      await payload.update({ collection: 'users', id: user.id, user, overrideAccess: false, data: { cart }, context: { shopCart: true }, depth: 0 })
      return json({ ok: true })
    }
    if (input.action === 'checkout') {
      const items = parseCart(input.lines)
      const phone = text(input.phone)
      const address = text(input.address)
      const key = text(input.key)
      if (!items?.length || address.length < 8 || address.length > 300 || !/^\+?[0-9 ()-]{8,24}$/.test(phone) || phone.replace(/\D/g, '').length < 9
        || !/^[a-f0-9-]{36}$/.test(key) || !Array.isArray(input.quotes) || input.quotes.length !== items.length || !input.quotes.every((price: unknown) => Number.isSafeInteger(price))) {
        return fail('Vérifiez le contenu du panier, l’adresse et le numéro de téléphone.')
      }
      const reference = `NM-${key}`
      const previous = () => payload.find({ collection: 'orders', overrideAccess: false, user, depth: 0, limit: 1, where: { reference: { equals: reference } } })
      let order = (await previous()).docs[0]
      if (!order) {
        try {
          order = await payload.create({
            collection: 'orders', overrideAccess: false, user, context: { shopCheckout: true }, depth: 0,
            data: { reference, customer: user.id, phone, address, subtotal: 0, status: 'pending', payment: 'unpaid',
              lines: items.map((item, index) => ({ product: item.id, quantity: item.quantity, name: 'Article', unitPrice: input.quotes[index] })) },
          })
        } catch (error) {
          order = (await previous()).docs[0]
          if (!order) throw error
        }
      }
      await payload.update({ collection: 'users', id: user.id, overrideAccess: false, user, context: { shopCart: true }, depth: 0, data: { cart: [] } })
      return json({ order: summary(order) })
    }
    return fail('Action inconnue.')
  } catch (error) {
    if (error instanceof APIError && error.status === 409) return fail(error.message, 409)
    return fail('L’opération n’a pas pu aboutir. Réessayez dans quelques instants.', 503)
  }
}

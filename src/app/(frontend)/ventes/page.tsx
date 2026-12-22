import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayloadClient } from '@/lib/payload'
import { money, orderStates, paymentStates } from '@/lib/commerce'

export const metadata = { title: 'Tableau des ventes — Naya Market', robots: { index: false, follow: false } }

export default async function SalesPage() {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (user?.collection !== 'admins') redirect('/admin')
  const start = new Date()
  start.setUTCDate(start.getUTCDate() - 29)
  start.setUTCHours(0, 0, 0, 0)
  const after = { greater_than_equal: start.toISOString() }
  const [paid, recent, pending] = await Promise.all([
    payload.find({ collection: 'orders', overrideAccess: false, user, depth: 0, pagination: false,
      where: { payment: { equals: 'paid' }, paidAt: after }, select: { subtotal: true, deliveryFee: true } }),
    payload.find({ collection: 'orders', overrideAccess: false, user, depth: 0, limit: 15, sort: '-createdAt', where: { createdAt: after } }),
    payload.count({ collection: 'orders', overrideAccess: false, user, where: { status: { equals: 'pending' } } }),
  ])
  const revenue = paid.docs.reduce((sum, order) => sum + order.subtotal, 0)
  const delivery = paid.docs.reduce((sum, order) => sum + (order.deliveryFee ?? 0), 0)
  const metrics = [
    { name: 'Ventes encaissées hors livraison', value: money(revenue) },
    { name: 'Commandes payées', value: paid.totalDocs },
    { name: 'Frais de livraison encaissés', value: money(delivery) },
    { name: 'Demandes en attente • toutes dates', value: pending.totalDocs },
  ]
  return <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
    <a href="/admin" className="inline-flex min-h-11 items-center font-bold text-bronze hover:underline">← Administration</a>
    <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Tableau des ventes</h1>
    <p className="mt-3 text-[#64594c]">30 derniers jours, sur la base des paiements marqués « Payé » dans les commandes.</p>
    <dl className="my-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map(metric => <div key={metric.name} className="rounded-xl border border-line bg-paper p-4"><dt className="text-sm">{metric.name}</dt><dd className="mt-2 text-xl font-bold text-bronze">{metric.value}</dd></div>)}
    </dl>
    <h2 className="font-display text-2xl font-bold">Commandes récentes</h2>
    {recent.docs.length ? <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
      {recent.docs.map(order => <li key={order.id} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 px-4 py-2 text-sm">
        <a className="inline-flex min-h-11 items-center break-all font-bold text-bronze hover:underline" href={`/admin/collections/orders/${encodeURIComponent(order.id)}`}>{order.reference}</a>
        <span>{orderStates[order.status]} · {paymentStates[order.payment]}</span><strong>{money(order.subtotal)}</strong>
      </li>)}
    </ul> : <p className="mt-4 rounded-xl border border-line bg-paper p-4">Aucune commande au cours des 30 derniers jours.</p>}
    <a className="mt-4 inline-flex min-h-11 items-center font-bold text-bronze hover:underline" href="/admin/collections/orders">Consulter toutes les commandes</a>
  </main>
}

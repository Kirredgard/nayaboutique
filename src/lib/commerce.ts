export const orderStates = {
  pending: 'En attente de confirmation',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
} as const

export const paymentStates = { unpaid: 'Non payé', paid: 'Payé', refunded: 'Remboursé' } as const
export const money = (amount: number) => `${new Intl.NumberFormat('fr-SN').format(amount)} FCFA`
export type CartLine = { id: string; quantity: number }
export type Cart = Record<string, number>
export type CategoryCard = { id: string; name: string; title: string; image: string | null }
export type ProductCard = {
  id: string; name: string; price: number; stock: number; image: string | null;
  category: string; categoryName: string; promotion: boolean; legacyId?: number | null
}
export type OrderSummary = {
  id: string; reference: string; status: keyof typeof orderStates; payment: keyof typeof paymentStates;
  subtotal: number; deliveryFee: number | null; createdAt: string; tracking?: string | null;
  lines: { name: string; quantity: number; unitPrice: number }[];
}
export type Account = { name: string; email: string; cart: CartLine[]; orders: OrderSummary[] }

export function parseCart(input: unknown): CartLine[] | null {
  if (!Array.isArray(input) || input.length > 40) return null
  const seen = new Set<string>()
  const output: CartLine[] = []
  for (const row of input) {
    if (!row || typeof row.id !== 'string' || !/^[a-zA-Z0-9_-]{1,120}$/.test(row.id)
      || seen.has(row.id) || !Number.isSafeInteger(row.quantity) || row.quantity < 1 || row.quantity > 99) return null
    seen.add(row.id)
    output.push({ id: row.id, quantity: row.quantity })
  }
  return output
}

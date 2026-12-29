export const IN_PROGRESS = ['RECEIVED', 'PREPARING', 'READY']
export const isLate = (o, now) => (o.status === 'RECEIVED' || o.status === 'PREPARING') && now > o.pickupAt

/** Sales and order count, cancelled orders left out. */
export function summarize(orders) {
  const kept = orders.filter((o) => o.status !== 'CANCELLED')
  return { sales: kept.reduce((s, o) => s + o.subtotal, 0), orders: kept.length }
}

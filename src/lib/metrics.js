import { addDays, daysBetween, MIN } from './time.js'

export const IN_PROGRESS = ['RECEIVED', 'PREPARING', 'READY']
export const isLate = (o, now) => (o.status === 'RECEIVED' || o.status === 'PREPARING') && now > o.pickupAt

export const inRange = (orders, from, to) => orders.filter((o) => o.day >= from && o.day <= to)

export function summarize(orders) {
  const kept = orders.filter((o) => o.status !== 'CANCELLED')
  const ready = kept.filter((o) => o.readyAt)
  const sales = kept.reduce((s, o) => s + o.subtotal, 0)
  return {
    sales,
    orders: kept.length,
    average: kept.length ? Math.round(sales / kept.length) : 0,
    prepMinutes: ready.length ? ready.reduce((s, o) => s + (o.readyAt - o.placedAt) / MIN, 0) / ready.length : null,
    onTime: ready.length ? ready.filter((o) => o.readyAt <= o.pickupAt + 2 * MIN).length / ready.length : null,
    cancelled: orders.length - kept.length,
  }
}

/** One summary per day, empty days included, so the time axis stays even. */
export function daily(orders, from, to) {
  const groups = new Map()
  for (let i = 0; i <= daysBetween(from, to); i++) groups.set(addDays(from, i), [])
  for (const o of orders) groups.get(o.day)?.push(o)
  return [...groups].map(([day, list]) => ({ day, ...summarize(list) }))
}

/** Totals by key, biggest first. `entries(order)` returns [key, amount] pairs. */
export function rank(orders, entries) {
  const totals = new Map()
  for (const o of orders) {
    if (o.status === 'CANCELLED') continue
    for (const [key, amount] of entries(o)) totals.set(key, (totals.get(key) ?? 0) + amount)
  }
  return [...totals].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)
}

/** Keep the first `n` rows and fold the rest into "Other". */
export const foldOther = (rows, n = 3) =>
  rows.length <= n + 1 ? rows : [...rows.slice(0, n), { label: 'Other', value: rows.slice(n).reduce((s, r) => s + r.value, 0) }]

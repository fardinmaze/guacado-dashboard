// Sample orders, generated in the browser. Deterministic per branch and day, so a reload
// shows the same history. Nothing here is real sales data.
import { defaultSelection, unitCents, summaryParts } from '../lib/pricing.js'
import { addDays, fromWall, MIN } from '../lib/time.js'

export const HISTORY_DAYS = 60
// SAMPLE tax rates by state, as in the website, until each store's rate is confirmed.
export const SAMPLE_TAX_RATES = { NY: 0.08875, NJ: 0.06625, CT: 0.0735, MD: 0.06, PA: 0.06, MI: 0.06 }

const GUESTS = ['Sara', 'Marcus', 'Priya', 'Devon', 'Lina', 'Carlos', 'Aisha', 'Jordan', 'Mei', 'Omar', 'Nina', 'Tyler', 'Rosa', 'Kofi', 'Elena', 'Sam', 'Yuki', 'Andre', 'Farah', 'Luis']

function rng(text) {
  let a = 2166136261
  for (let i = 0; i < text.length; i++) a = Math.imul(a ^ text.charCodeAt(i), 16777619)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pick = (r, list) => list[Math.floor(r() * list.length)]

export function catalog(menu) {
  return menu.categories
    .filter((c) => !/cater/i.test(c.slug))
    .flatMap((c) => c.items.map((i) => ({ ...i, category: c.slug, categoryName: c.name })))
}

/** A popularity-weighted picker, the same for every run. */
function weighted(items) {
  const r = rng('popularity')
  const weights = items.map((i) => (i.kind === 'BUILDER' ? 14 : 0.2 + r() ** 3 * 4))
  const total = weights.reduce((a, b) => a + b, 0)
  return (rand) => {
    let x = rand() * total
    for (let i = 0; i < items.length; i++) if ((x -= weights[i]) <= 0) return items[i]
    return items.at(-1)
  }
}

function makeLine(r, choose) {
  const item = choose(r)
  const selections = defaultSelection(item)
  for (const g of item.groups ?? []) {
    if (g.minSelect > 0 && (g.maxSelect === 1 || g.setsPrice)) selections[g.key] = [{ name: pick(r, g.options).name, level: 'regular' }]
  }
  return {
    slug: item.slug,
    name: item.name,
    category: item.categoryName,
    qty: r() < 0.82 ? 1 : 2,
    unit: unitCents(item, selections),
    detail: summaryParts(item, selections).join(', '),
  }
}

/** Minutes after 10:00: lunch and dinner peaks and a long late-night tail. */
function orderMinute(r) {
  const x = r()
  const [from, len] = x < 0.3 ? [90, 180] : x < 0.72 ? [420, 240] : x < 0.88 ? [660, 360] : [0, 1070]
  return from + Math.floor(r() * len)
}

export function buildOrder(r, { store, dayKey, placedAt, number, choose }) {
  const lines = Array.from({ length: 1 + Math.floor(r() ** 2 * 3) }, () => makeLine(r, choose))
  const subtotal = lines.reduce((s, l) => s + l.unit * l.qty, 0)
  const prep = 12 + Math.floor(r() * 9)
  return {
    id: `${store.slug}|${dayKey}|${number}`,
    number,
    store: store.slug,
    day: dayKey,
    placedAt,
    pickupAt: placedAt + prep * MIN,
    readyAt: null,
    channel: r() < 0.58 ? 'App' : 'Website',
    guest: `${pick(r, GUESTS)} ${pick(r, 'ABCDGHJKLMNPRST')}.`,
    lines,
    subtotal,
    tax: Math.round(subtotal * (store.taxRate ?? SAMPLE_TAX_RATES[store.state] ?? 0)),
    status: 'PICKED_UP',
  }
}

export function generate({ stores, menu, now, today, pausedSlugs = [] }) {
  const choose = weighted(catalog(menu))
  const orders = []
  for (const store of stores.filter((s) => s.status !== 'COMING_SOON')) {
    const busy = 0.55 + rng(store.slug)() * 0.9
    for (let back = HISTORY_DAYS - 1; back >= 0; back--) {
      const dayKey = addDays(today, -back)
      const r = rng(store.slug + dayKey)
      const [y, m, d] = dayKey.split('-').map(Number)
      const weekday = new Date(Date.parse(dayKey)).getUTCDay()
      const factor = [1.1, 0.8, 0.85, 0.9, 1, 1.25, 1.3][weekday]
      const count = Math.round(24 * busy * factor * (0.85 + r() * 0.3))
      const minutes = Array.from({ length: count }, () => orderMinute(r)).sort((a, b) => a - b)
      const open = fromWall(y, m, d, 10)
      minutes.forEach((minute, i) => {
        // Each order has its own stream, so the clock moving does not reshuffle later orders.
        const or = rng(`${store.slug}${dayKey}#${i}`)
        const placedAt = open + minute * MIN
        if (placedAt > now) return
        const age = (now - placedAt) / MIN
        if (pausedSlugs.includes(store.slug) && age < 45) return
        const o = buildOrder(or, { store, dayKey, placedAt, number: i + 1, choose })
        const toPickup = (o.pickupAt - now) / MIN
        if (toPickup < -15) {
          if (or() < 0.035) o.status = 'CANCELLED'
          else o.readyAt = o.pickupAt + Math.round(or() * 11 - 8) * MIN
        } else if (age < 4) o.status = 'RECEIVED'
        else if (toPickup > 3) o.status = 'PREPARING'
        else if (or() < 0.7) {
          o.status = 'READY'
          o.readyAt = Math.min(now, o.pickupAt)
        } else o.status = 'PREPARING'
        orders.push(o)
      })
    }
  }
  return { orders: orders.sort((a, b) => a.placedAt - b.placedAt), choose }
}

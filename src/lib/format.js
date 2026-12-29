import { TZ } from './time.js'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const compact = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 })

export const money = (cents) => usd.format(cents / 100)
export const moneyRound = (cents) => whole.format(cents / 100)
export const moneyShort = (cents) => compact.format(cents / 100)
export const count = (n) => n.toLocaleString('en-US')
export const plural = (n, one, many = one + 's') => `${count(n)} ${n === 1 ? one : many}`
export const percent = (x) => (x == null ? '–' : `${Math.round(x * 100)}%`)

const timeFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' })
export const time = (ts) => timeFmt.format(ts).replace(/\s?([AP])M/, (_, x) => x.toLowerCase() + 'm')
const dayFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' })
export const dayLabel = (key) => dayFmt.format(new Date(key))
const shortFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' })
export const dayShort = (key) => shortFmt.format(new Date(key))

export const STATUS = {
  RECEIVED: { label: 'New', tone: 'new' },
  PREPARING: { label: 'Preparing', tone: 'preparing' },
  READY: { label: 'Ready', tone: 'ready' },
  PICKED_UP: { label: 'Picked up', tone: 'done' },
  CANCELLED: { label: 'Cancelled', tone: 'cancelled' },
}

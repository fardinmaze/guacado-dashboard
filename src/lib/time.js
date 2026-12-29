// Every branch is on US Eastern time (Detroit matches New York). A business day opens at
// 10:00 and runs to 04:00 the next morning, so it is labelled by the day it opens.
export const TZ = 'America/New_York'
export const HOUR = 3_600_000
export const DAY = 24 * HOUR
export const MIN = 60_000

const partsFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit',
})

export function wallParts(ts) {
  const p = Object.fromEntries(partsFmt.formatToParts(ts).map((x) => [x.type, x.value]))
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute }
}

/** Instant for a wall-clock time in TZ. `h` may exceed 23 (rolls into the next day). */
export function fromWall(y, m, d, h = 0, min = 0) {
  const guess = Date.UTC(y, m - 1, d, h, min)
  const offset = (ts) => {
    const p = wallParts(ts)
    return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min) - ts
  }
  return guess - offset(guess - offset(guess))
}

/** 'YYYY-MM-DD' of the business day an instant belongs to (days roll over at 04:00). */
export function businessDay(ts) {
  const p = wallParts(ts)
  const date = Date.UTC(p.y, p.m - 1, p.d) - (p.h < 4 ? DAY : 0)
  return new Date(date).toISOString().slice(0, 10)
}

export const addDays = (key, n) => new Date(Date.parse(key) + n * DAY).toISOString().slice(0, 10)
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY)

/**
 * The demo clock. Branches are closed from 04:00 to 10:00 Eastern and quiet until lunch,
 * so outside 12:00-23:00 the demo pretends it is 7:15pm on the latest such evening.
 * Returns the offset to add to Date.now().
 */
export function demoOffset(real = Date.now()) {
  const p = wallParts(real)
  if (p.h >= 12 && p.h < 23) return 0
  const d = new Date(Date.UTC(p.y, p.m - 1, p.d) - (p.h < 12 ? DAY : 0))
  return fromWall(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), 19, 15) - real
}

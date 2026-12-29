import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { generate, HISTORY_DAYS } from '../src/data/mock.js'
import { daily, foldOther, summarize } from '../src/lib/metrics.js'
import { businessDay, demoOffset, fromWall, wallParts } from '../src/lib/time.js'

const load = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url)))
const { stores } = load('locations.seed.json')
const menu = load('menu.seed.json')
const now = fromWall(2026, 12, 29, 19, 15)
const run = () => generate({ stores, menu, now, today: '2026-12-29' }).orders

test('business day rolls over at 04:00 Eastern, across DST too', () => {
  assert.equal(businessDay(fromWall(2026, 12, 30, 3, 59)), '2026-12-29')
  assert.equal(businessDay(fromWall(2026, 12, 30, 4, 0)), '2026-12-30')
  assert.equal(wallParts(fromWall(2026, 3, 8, 10)).h, 10)
})

test('demo clock lands on a busy evening when branches are quiet', () => {
  assert.equal(demoOffset(now), 0)
  const early = fromWall(2026, 12, 29, 6)
  assert.equal(early + demoOffset(early), fromWall(2026, 12, 28, 19, 15))
})

test('sample orders are repeatable, priced, unique and never in the future', () => {
  const orders = run()
  assert.deepEqual(orders.slice(-20), run().slice(-20))
  assert.ok(orders.every((o) => o.placedAt <= now && o.subtotal > 0 && Number.isInteger(o.subtotal + o.tax)))
  assert.equal(new Set(orders.map((o) => o.id)).size, orders.length)
  assert.equal(new Set(orders.map((o) => o.store)).size, 19)
  assert.equal(new Set(orders.map((o) => o.day)).size, HISTORY_DAYS)
})

test('cancelled orders do not count as sales; empty days stay on the axis', () => {
  const o = { day: '2026-12-29', subtotal: 1000, placedAt: 0, pickupAt: 0, readyAt: null }
  const list = [{ ...o, status: 'PICKED_UP' }, { ...o, status: 'CANCELLED' }]
  assert.deepEqual([summarize(list).sales, summarize(list).orders, summarize(list).cancelled], [1000, 1, 1])
  assert.deepEqual(daily(list, '2026-12-27', '2026-12-29').map((d) => d.sales), [0, 0, 1000])
  assert.equal(foldOther([1, 2, 3, 4, 5].map((v) => ({ label: `${v}`, value: v }))).at(-1).value, 9)
})

// The only module that knows the data is fake. To go live, replace the generator and the
// actions below with API calls; views read `session`, `db` and the computed lists.
import { computed, markRaw, reactive, ref, shallowRef, watch } from 'vue'
import menu from './data/menu.seed.json'
import locations from './data/locations.seed.json'
import { buildOrder, catalog, generate, SAMPLE_TAX_RATES } from './data/mock.js'
import { businessDay, demoOffset, MIN } from './lib/time.js'
import { IN_PROGRESS, isLate } from './lib/metrics.js'

const KEY = 'guacado.dashboard.demo.v1'
const offset = demoOffset()
export const demoClock = offset !== 0
export const now = ref(Date.now() + offset)
setInterval(() => (now.value = Date.now() + offset), 30_000)
export const today = computed(() => businessDay(now.value))

let saved = {}
try {
  saved = JSON.parse(localStorage.getItem(KEY)) ?? {}
} catch {
  saved = {}
}
// Order changes only make sense for the business day they were made on.
if (saved.day !== today.value) saved = { ...saved, statuses: {}, added: [] }

export const items = catalog(menu)

const DEFAULT_PAUSED = ['bronx-746-lydig-ave']
export const branches = reactive(
  locations.stores.map((s) => ({
    slug: s.slug,
    name: s.address,
    city: s.city,
    state: s.state,
    comingSoon: s.status === 'COMING_SOON',
    opensAt: s.hours.daily.opensAt,
    closesAt: s.hours.daily.closesAt,
    paused: DEFAULT_PAUSED.includes(s.slug),
    prepMinutes: 12,
    slotCapacity: 8,
    taxRate: s.taxRate ?? SAMPLE_TAX_RATES[s.state],
    soldOut: [],
    ...saved.branches?.[s.slug],
  })),
)
if (!saved.branches) {
  const open = branches.filter((b) => !b.comingSoon)
  open[0].soldOut = [items[3].slug, items[8].slug]
  open[4].soldOut = [items[5].slug]
}
export const branchBySlug = (slug) => branches.find((b) => b.slug === slug)

export const session = reactive({
  role: saved.role ?? 'owner',
  // For the owner this is a filter ('all' or a slug). Staff are tied to one branch.
  branch: saved.branch ?? 'all',
})

const generated = generate({ stores: locations.stores, menu, now: now.value, today: today.value, pausedSlugs: DEFAULT_PAUSED })
const statuses = saved.statuses ?? {}
const added = saved.added ?? []
const all = generated.orders.concat(added)
for (const o of all) Object.assign(o, statuses[o.id])
export const db = shallowRef(markRaw(all))

export const scoped = computed(() =>
  session.branch === 'all' ? db.value : db.value.filter((o) => o.store === session.branch),
)
export const scopedBranches = computed(() =>
  branches.filter((b) => !b.comingSoon && (session.branch === 'all' || b.slug === session.branch)),
)
export const active = computed(() => scoped.value.filter((o) => o.day === today.value && IN_PROGRESS.includes(o.status)))
export const late = computed(() => active.value.filter((o) => isLate(o, now.value)))

// A new array each time: computed lists only update when the value they read changes.
function publish(list) {
  db.value = markRaw([...list])
}

export function setRole(role) {
  session.role = role
  if (role === 'owner') session.branch = 'all'
  else if (session.branch === 'all') session.branch = branches.find((b) => !b.comingSoon).slug
  persist()
}

export function setStatus(order, status) {
  const patch = { status }
  if (status === 'READY') patch.readyAt = now.value
  Object.assign(order, patch)
  statuses[order.id] = { ...statuses[order.id], ...patch }
  publish(db.value)
  persist()
}

export function simulateOrder() {
  const open = scopedBranches.value.filter((b) => !b.paused)
  if (!open.length) return null
  const branch = open[Math.floor(Math.random() * open.length)]
  const store = locations.stores.find((s) => s.slug === branch.slug)
  const todays = db.value.filter((o) => o.store === branch.slug && o.day === today.value)
  const order = buildOrder(Math.random, {
    store: { ...store, taxRate: branch.taxRate },
    dayKey: today.value,
    placedAt: now.value,
    number: Math.max(0, ...todays.map((o) => o.number)) + 1,
    choose: generated.choose,
  })
  order.status = 'RECEIVED'
  order.pickupAt = now.value + branch.prepMinutes * MIN
  // Marked so it cannot collide with a generated order after a reload.
  order.id += '|test'
  added.push(order)
  publish([...db.value, order])
  persist()
  return order
}

function persist() {
  const data = {
    day: today.value,
    role: session.role,
    branch: session.branch,
    statuses,
    added,
    branches: Object.fromEntries(
      branches.map(({ slug, paused, prepMinutes, slotCapacity, taxRate, opensAt, closesAt, soldOut }) => [
        slug,
        { paused, prepMinutes, slotCapacity, taxRate, opensAt, closesAt, soldOut },
      ]),
    ),
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    // Private windows can refuse storage; the demo still works for this visit.
  }
}
watch(branches, persist, { deep: true })
watch(() => session.branch, persist)

export function resetDemo() {
  localStorage.removeItem(KEY)
  location.assign('/')
}

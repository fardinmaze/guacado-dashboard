<script setup>
import { computed, onMounted, ref } from 'vue'
import { ArrowRight, ChefHat, Ban, Store, Clock, DollarSign, ReceiptText, Calculator, Timer, CircleCheck, CircleX } from '@lucide/vue'
import Card from '../components/Card.vue'
import LineChart from '../components/LineChart.vue'
import DonutChart from '../components/DonutChart.vue'
import BarList from '../components/BarList.vue'
import StatusChip from '../components/StatusChip.vue'
import { active, branchBySlug, late, now, scoped, scopedBranches, session, today } from '../store'
import { daily, foldOther, inRange, rank, summarize } from '../lib/metrics'
import { addDays, daysBetween, MIN, wallParts } from '../lib/time'
import { HISTORY_DAYS } from '../data/mock'
import { count, dayShort, money, moneyRound, moneyShort, percent, plural, time } from '../lib/format'

const loading = ref(true)
onMounted(() => setTimeout(() => (loading.value = false), 300))

const preset = ref('today')
const custom = ref({ from: addDays(today.value, -13), to: today.value })
const earliest = computed(() => addDays(today.value, 1 - HISTORY_DAYS))
const range = computed(() => {
  if (preset.value === 'custom') return custom.value
  const days = { today: 1, '7d': 7, '30d': 30 }[preset.value]
  return { from: addDays(today.value, 1 - days), to: today.value }
})
const invalid = computed(() => !range.value.from || !range.value.to || range.value.from > range.value.to)
const periodLabel = computed(() => {
  const { from, to } = range.value
  if (invalid.value) return 'Choose a valid date range'
  return from === to ? dayShort(from) : `${dayShort(from)} to ${dayShort(to)}`
})
const orders = computed(() => (invalid.value ? [] : inRange(scoped.value, range.value.from, range.value.to)))
const stats = computed(() => summarize(orders.value))

// Compare like with like: today against the same weekday last week up to this time of day,
// a longer period against the one just before it.
const previous = computed(() => {
  if (invalid.value) return null
  const { from, to } = range.value
  const length = daysBetween(from, to) + 1
  const shift = length === 1 ? 7 : length
  const start = addDays(from, -shift)
  if (start < earliest.value) return null
  let list = inRange(scoped.value, start, addDays(to, -shift))
  if (to === today.value) list = list.filter((o) => o.day !== addDays(today.value, -shift) || o.placedAt <= now.value - shift * 86_400_000)
  return summarize(list)
})
const change = (key) => {
  const before = previous.value?.[key]
  if (!before) return 'No earlier period to compare'
  const diff = Math.round(((stats.value[key] - before) / before) * 100)
  const against = range.value.from === range.value.to ? 'same day last week' : 'previous period'
  return diff === 0 ? `No change from ${against}` : `${Math.abs(diff)}% ${diff > 0 ? 'above' : 'below'} ${against}`
}

// Sparklines and the trend show at least a week, so a single day still has context.
const trendFrom = computed(() => {
  const week = addDays(range.value.to || today.value, -6)
  const from = range.value.from && range.value.from < week ? range.value.from : week
  return from < earliest.value ? earliest.value : from
})
const series = computed(() => (invalid.value ? [] : daily(inRange(scoped.value, trendFrom.value, range.value.to), trendFrom.value, range.value.to)))
const points = (key, scale = 1) => series.value.map((d) => ({ label: dayShort(d.day), value: (d[key] ?? 0) * scale }))

const metrics = computed(() => [
  { key: 'sales', name: 'Net sales', icon: DollarSign, value: money(stats.value.sales), help: 'Item totals before tax. Cancelled orders excluded.', note: change('sales') },
  { key: 'orders', name: 'Orders', icon: ReceiptText, value: count(stats.value.orders), help: 'Pickup orders placed, not cancelled.', note: change('orders') },
  { key: 'average', name: 'Average order', icon: Calculator, value: money(stats.value.average), help: 'Net sales divided by orders.', note: change('average') },
  { key: 'prepMinutes', name: 'Time to ready', icon: Timer, value: stats.value.prepMinutes == null ? '–' : `${Math.round(stats.value.prepMinutes)} min`, help: 'Average from order placed to marked ready.', note: change('prepMinutes') },
  { key: 'onTime', name: 'Ready on time', icon: CircleCheck, value: percent(stats.value.onTime), help: 'Ready within 2 minutes of the pickup time.', note: change('onTime') },
  { key: 'cancelled', name: 'Cancelled', icon: CircleX, value: count(stats.value.cancelled), help: 'Orders cancelled in this period.', note: change('cancelled') },
])

const greeting = computed(() => {
  const h = wallParts(now.value).h
  return h < 4 || h >= 17 ? 'Good evening' : h < 12 ? 'Good morning' : 'Good afternoon'
})
const where = computed(() => (session.branch === 'all' ? 'All branches' : branchBySlug(session.branch).name))
const paused = computed(() => scopedBranches.value.filter((b) => b.paused))

const actions = [
  { to: '/live', label: 'Work the order queue', icon: ChefHat },
  { to: '/menu', label: 'Mark an item sold out', icon: Ban },
  { to: '/branches', label: 'Pause a branch', icon: Store },
  { to: '/branches?edit=1', label: 'Change branch hours', icon: Clock },
]

const alerts = computed(() => {
  const list = []
  if (late.value.length) {
    const oldest = Math.max(...late.value.map((o) => Math.ceil((now.value - o.pickupAt) / MIN)))
    list.push({ tone: 'late', text: `${plural(late.value.length, 'order')} past pickup time`, detail: `Oldest is ${plural(oldest, 'minute')} overdue`, to: '/orders?show=late' })
  }
  const fresh = active.value.filter((o) => o.status === 'RECEIVED').length
  if (fresh) list.push({ tone: 'new', text: `${plural(fresh, 'new order')} waiting to start`, to: '/live' })
  if (paused.value.length) list.push({ tone: 'preparing', text: `${plural(paused.value.length, 'branch', 'branches')} paused for online orders`, detail: paused.value.map((b) => b.name).join(', '), to: '/branches?show=paused' })
  const sold = scopedBranches.value.reduce((s, b) => s + b.soldOut.length, 0)
  if (sold) list.push({ tone: 'preparing', text: `${plural(sold, 'item')} marked sold out`, detail: `Across ${plural(scopedBranches.value.filter((b) => b.soldOut.length).length, 'branch', 'branches')}`, to: '/menu?show=soldout' })
  return list
})

const channels = computed(() => rank(orders.value, (o) => [[o.channel, o.subtotal]]))
const pipeline = computed(() => [
  { label: 'New', value: active.value.filter((o) => o.status === 'RECEIVED').length },
  { label: 'Preparing', value: active.value.filter((o) => o.status === 'PREPARING').length },
  { label: 'Ready for pickup', value: active.value.filter((o) => o.status === 'READY').length },
])
const waiting = computed(() => {
  const bands = [['Under 10 min', 0, 10], ['10 to 20 min', 10, 20], ['20 to 30 min', 20, 30], ['Over 30 min', 30, Infinity]]
  return bands.map(([label, min, max]) => ({ label, value: active.value.filter((o) => { const age = (now.value - o.placedAt) / MIN; return age >= min && age < max }).length }))
})
const topItems = computed(() => rank(orders.value, (o) => o.lines.map((l) => [l.name === 'Build Your Own' ? l.name : `${l.name} (${l.category})`, l.qty])).slice(0, 10))
const categories = computed(() => foldOther(rank(orders.value, (o) => o.lines.map((l) => [l.category, l.unit * l.qty]))))
const topBranches = computed(() => rank(orders.value, (o) => [[o.store, o.subtotal]]).slice(0, 10).map((r) => ({ label: branchBySlug(r.label).name, value: r.value })))
const recent = computed(() => scoped.value.slice(-10).reverse())
</script>

<template>
  <section class="card">
    <h1>{{ greeting }}</h1>
    <p class="muted">{{ where }} · {{ dayShort(today) }} · {{ plural(scopedBranches.length - paused.length, 'branch', 'branches') }} taking orders<template v-if="paused.length">, {{ paused.length }} paused</template> · {{ plural(active.length, 'order') }} in progress</p>
  </section>

  <nav class="grid g-actions" aria-label="Quick actions">
    <RouterLink v-for="a in actions" :key="a.label" :to="a.to" class="card action">
      <span class="tile"><component :is="a.icon" :size="20" :stroke-width="1.75" /></span>
      {{ a.label }}
      <ArrowRight class="go" :size="18" />
    </RouterLink>
  </nav>

  <div class="row between">
    <div>
      <h2>How we are doing</h2>
      <p class="muted">{{ periodLabel }}</p>
    </div>
    <div class="row">
      <div class="seg" role="group" aria-label="Period">
        <button v-for="p in [['today', 'Today'], ['7d', '7 days'], ['30d', '30 days'], ['custom', 'Custom']]" :key="p[0]" :aria-pressed="preset === p[0]" @click="preset = p[0]">{{ p[1] }}</button>
      </div>
      <template v-if="preset === 'custom'">
        <label class="row">From <input v-model="custom.from" type="date" :min="earliest" :max="today" /></label>
        <label class="row">To <input v-model="custom.to" type="date" :min="earliest" :max="today" /></label>
      </template>
    </div>
  </div>

  <div class="grid g-metrics">
    <Card v-for="m in metrics" :key="m.key" :loading="loading" :empty="invalid">
      <div class="row" style="flex-wrap: nowrap">
        <span class="tile"><component :is="m.icon" :size="20" :stroke-width="1.75" /></span>
        <div><strong>{{ m.name }}</strong><p class="muted" style="font-size: 12px">{{ m.help }}</p></div>
      </div>
      <p class="big">{{ m.value }}</p>
      <p class="muted">{{ m.note }}</p>
      <LineChart spark :height="36" :points="points(m.key)" :label="`${m.name} by day`" />
    </Card>
  </div>

  <Card title="Needs attention" :loading="loading" :empty="!alerts.length" empty-text="All clear. Nothing needs you right now.">
    <div class="grid" style="gap: 8px">
      <div v-for="a in alerts" :key="a.text" class="alert" :class="`t-${a.tone}`">
        <div><strong>{{ a.text }}</strong><small v-if="a.detail">{{ a.detail }}</small></div>
        <RouterLink :to="a.to">View<span class="sr">: {{ a.text }}</span></RouterLink>
      </div>
    </div>
  </Card>

  <div class="grid g-main">
    <Card title="Net sales by day" :loading="loading" :empty="!series.some((d) => d.sales)">
      <template #aside><span class="muted">{{ moneyRound(series.reduce((s, d) => s + d.sales, 0)) }} from {{ dayShort(trendFrom) }}</span></template>
      <LineChart :points="points('sales')" :format="moneyRound" :axis-format="moneyShort" label="Net sales by day" />
      <details>
        <summary>View as table</summary>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Day</th><th class="r">Orders</th><th class="r">Net sales</th></tr></thead>
            <tbody><tr v-for="d in series" :key="d.day"><td>{{ dayShort(d.day) }}</td><td class="r">{{ d.orders }}</td><td class="r">{{ money(d.sales) }}</td></tr></tbody>
          </table>
        </div>
      </details>
    </Card>
    <Card title="Where orders come from" :loading="loading" :empty="!channels.length">
      <DonutChart :rows="channels" :format="moneyShort" :centre="moneyShort(stats.sales)" />
    </Card>
  </div>

  <div class="grid g-half">
    <Card title="Orders by stage, now" :loading="loading" :empty="!active.length" empty-text="No orders in progress.">
      <BarList :rows="pipeline" :format="count" />
    </Card>
    <Card title="Time since ordered, now" :loading="loading" :empty="!active.length" empty-text="No orders in progress.">
      <BarList :rows="waiting" :format="count" />
    </Card>
  </div>

  <div class="grid g-main">
    <Card title="Top 10 items by quantity" :loading="loading" :empty="!topItems.length">
      <BarList :rows="topItems" :format="count" />
    </Card>
    <Card title="Sales by category" :loading="loading" :empty="!categories.length">
      <DonutChart :rows="categories" :format="moneyShort" :centre="moneyShort(categories.reduce((s, c) => s + c.value, 0))" />
    </Card>
  </div>

  <Card v-if="session.branch === 'all'" title="Top branches by net sales" :loading="loading" :empty="!topBranches.length">
    <BarList :rows="topBranches" :format="moneyRound" two numbered />
  </Card>

  <Card title="Recent orders" :loading="loading" :empty="!recent.length">
    <template #aside><RouterLink to="/orders">View all</RouterLink></template>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Order</th><th>Guest</th><th>Branch</th><th>Placed</th><th>Status</th><th class="r">Total</th></tr></thead>
        <tbody>
          <tr v-for="o in recent" :key="o.id">
            <td class="num">#{{ o.number }}</td><td>{{ o.guest }}</td><td>{{ branchBySlug(o.store).name }}</td>
            <td>{{ dayShort(o.day) }}, {{ time(o.placedAt) }}</td><td><StatusChip :status="o.status" /></td>
            <td class="r" style="color: var(--accent-text); font-weight: 700">{{ money(o.subtotal + o.tax) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </Card>
</template>

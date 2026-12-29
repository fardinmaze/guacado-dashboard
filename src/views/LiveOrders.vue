<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'
import Card from '../components/Card.vue'
import StatusChip from '../components/StatusChip.vue'
import { active, branchBySlug, now, session, setStatus, simulateOrder } from '../store'
import { isLate } from '../lib/metrics'
import { time } from '../lib/format'

const LANES = [
  { status: 'RECEIVED', title: 'New', action: 'Start', next: 'PREPARING', cancel: true },
  { status: 'PREPARING', title: 'Preparing', action: 'Mark ready', next: 'READY', cancel: true },
  { status: 'READY', title: 'Ready', action: 'Picked up', next: 'PICKED_UP' },
]
const lanes = computed(() =>
  LANES.map((l) => ({ ...l, orders: active.value.filter((o) => o.status === l.status).sort((a, b) => a.pickupAt - b.pickupAt) })),
)

const PAGE = 12
const shown = ref({})
const message = ref('')

const kitchen = ref(session.role === 'kitchen')
watch(kitchen, (on) => (on ? (document.documentElement.dataset.theme = 'kitchen') : delete document.documentElement.dataset.theme), { immediate: true })
onUnmounted(() => delete document.documentElement.dataset.theme)

const confirming = ref(null)
const dialog = ref(null)
function askCancel(order) {
  confirming.value = order
  dialog.value.showModal()
}
function confirmCancel() {
  setStatus(confirming.value, 'CANCELLED')
  message.value = `Order #${confirming.value.number} cancelled.`
  dialog.value.close()
}
function advance(order, lane) {
  setStatus(order, lane.next)
  message.value = `Order #${order.number}: ${lane.action.toLowerCase()} done.`
}
function simulate() {
  const o = simulateOrder()
  message.value = o ? `New order #${o.number} at ${branchBySlug(o.store).name}.` : 'This branch is paused, so it cannot take orders.'
}
</script>

<template>
  <div class="row between">
    <h1>Live orders</h1>
    <div class="row">
      <button class="btn sec" :aria-pressed="kitchen" @click="kitchen = !kitchen">{{ kitchen ? 'Light screen' : 'Kitchen screen' }}</button>
      <button class="btn sec" @click="simulate">Add test order</button>
    </div>
  </div>
  <p class="muted" role="status">{{ message || 'Soonest pickup first.' }}</p>

  <div class="board">
    <div v-for="lane in lanes" :key="lane.status" class="lane">
      <h2>{{ lane.title }} ({{ lane.orders.length }})</h2>
      <Card v-if="!lane.orders.length" empty empty-text="No orders here." />
      <article v-for="o in lane.orders.slice(0, shown[lane.status] ?? PAGE)" :key="o.id" class="card ticket" :class="{ late: isLate(o, now) }">
        <div class="row between"><span class="no">#{{ o.number }}</span><StatusChip :status="o.status" :late="isLate(o, now)" /></div>
        <strong>{{ o.guest }} · pickup {{ time(o.pickupAt) }}</strong>
        <span v-if="session.branch === 'all'" class="muted">{{ branchBySlug(o.store).name }}</span>
        <ul>
          <li v-for="(l, i) in o.lines" :key="i">{{ l.qty }} × {{ l.name }}<div v-if="l.detail" class="muted">{{ l.detail }}</div></li>
        </ul>
        <div class="row">
          <button class="btn" style="flex: 1" @click="advance(o, lane)">{{ lane.action }}</button>
          <button v-if="lane.cancel" class="btn sec" @click="askCancel(o)">Cancel</button>
        </div>
      </article>
      <button v-if="lane.orders.length > (shown[lane.status] ?? PAGE)" class="btn sec" @click="shown[lane.status] = (shown[lane.status] ?? PAGE) + PAGE">
        Show more ({{ lane.orders.length - (shown[lane.status] ?? PAGE) }} left)
      </button>
    </div>
  </div>

  <dialog ref="dialog">
    <div class="form">
      <h2>Cancel order #{{ confirming?.number }}?</h2>
      <p>This cannot be undone. Tell the guest the order will not be made.</p>
      <div class="row between">
        <button class="btn sec" @click="dialog.close()">Keep order</button>
        <button class="btn danger" @click="confirmCancel">Cancel order</button>
      </div>
    </div>
  </dialog>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import Card from '../components/Card.vue'
import { branches, now, session, today, db } from '../store'
import { isLate, IN_PROGRESS, summarize } from '../lib/metrics'
import { moneyRound, plural } from '../lib/format'
import { wallParts } from '../lib/time'

const route = useRoute()
const pausedOnly = computed(() => route.query.show === 'paused')

function isOpenNow(b) {
  const { h, min } = wallParts(now.value)
  const hhmm = `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
  return b.closesAt > b.opensAt ? hhmm >= b.opensAt && hhmm < b.closesAt : hhmm >= b.opensAt || hhmm < b.closesAt
}
function stateOf(b) {
  if (b.comingSoon) return ['Coming soon', 'soon']
  if (b.paused) return ['Paused', 'preparing']
  return isOpenNow(b) ? ['Open', 'ready'] : ['Closed', 'done']
}

const rows = computed(() =>
  branches
    .filter((b) => (session.branch === 'all' || b.slug === session.branch) && (!pausedOnly.value || b.paused))
    .map((b) => {
      const todays = db.value.filter((o) => o.store === b.slug && o.day === today.value)
      return {
        branch: b,
        state: stateOf(b),
        inProgress: todays.filter((o) => IN_PROGRESS.includes(o.status)).length,
        late: todays.filter((o) => isLate(o, now.value)).length,
        sales: summarize(todays).sales,
      }
    }),
)

const dialog = ref(null)
const editing = ref(null)
const form = reactive({})
async function edit(b) {
  editing.value = b
  Object.assign(form, { opensAt: b.opensAt, closesAt: b.closesAt, prepMinutes: b.prepMinutes, slotCapacity: b.slotCapacity, taxPercent: +(b.taxRate * 100).toFixed(3) })
  await nextTick()
  dialog.value.showModal()
}
function save() {
  const { taxPercent, ...rest } = form
  Object.assign(editing.value, rest, { taxRate: taxPercent / 100 })
  dialog.value.close()
}
// "Change branch hours" from the overview opens the form when only one branch is in view.
onMounted(() => {
  if (route.query.edit && session.branch !== 'all') edit(rows.value[0].branch)
})
</script>

<template>
  <div class="row between">
    <h1>Branches</h1>
    <RouterLink v-if="pausedOnly" to="/branches">Show all branches</RouterLink>
  </div>
  <p v-if="route.query.edit && session.branch === 'all'" class="muted">Choose “Settings” on the branch you want to change.</p>
  <Card v-if="!rows.length" empty :empty-text="pausedOnly ? 'No branches are paused.' : 'No branches.'" />
  <div class="cards">
    <article v-for="r in rows" :key="r.branch.slug" class="card grid" style="gap: 8px; align-content: start">
      <div class="row between" style="flex-wrap: nowrap; align-items: start">
        <div><h2>{{ r.branch.name }}</h2><p class="muted">{{ r.branch.city }}, {{ r.branch.state }}</p></div>
        <span class="chip" :class="`t-${r.state[1]}`">{{ r.state[0] }}</span>
      </div>
      <template v-if="!r.branch.comingSoon">
        <p class="num">{{ plural(r.inProgress, 'order') }} in progress<strong v-if="r.late" style="color: var(--salsa)"> · {{ r.late }} late</strong></p>
        <p class="num">{{ moneyRound(r.sales) }} sales today</p>
        <p class="muted">{{ r.branch.opensAt }} to {{ r.branch.closesAt }} · {{ r.branch.prepMinutes }} min prep · {{ plural(r.branch.soldOut.length, 'item') }} sold out</p>
        <div class="row between">
          <button class="switch" role="switch" :aria-checked="!r.branch.paused" :aria-label="`Online ordering at ${r.branch.name}`" @click="r.branch.paused = !r.branch.paused">
            <i />{{ r.branch.paused ? 'Ordering paused' : 'Taking orders' }}
          </button>
          <button class="btn sec" @click="edit(r.branch)">Settings</button>
        </div>
      </template>
    </article>
  </div>

  <dialog ref="dialog">
    <form v-if="editing" class="form" @submit.prevent="save">
      <h2>{{ editing.name }}</h2>
      <label>Opens<input v-model="form.opensAt" type="time" required /></label>
      <label>Closes<input v-model="form.closesAt" type="time" required /></label>
      <label>Prep time (minutes)<input v-model.number="form.prepMinutes" type="number" min="5" max="90" required /></label>
      <label>Orders per 15-minute slot<input v-model.number="form.slotCapacity" type="number" min="1" max="100" required /></label>
      <label>Tax rate (%)<input v-model.number="form.taxPercent" type="number" min="0" max="20" step="0.001" required /></label>
      <p class="muted">Tax rates are samples until the owner confirms each branch.</p>
      <div class="row between">
        <button type="button" class="btn sec" @click="dialog.close()">Close</button>
        <button type="submit" class="btn">Save settings</button>
      </div>
    </form>
  </dialog>
</template>

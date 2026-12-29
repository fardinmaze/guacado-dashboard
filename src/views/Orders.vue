<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Card from '../components/Card.vue'
import StatusChip from '../components/StatusChip.vue'
import { branchBySlug, late, now, scoped, session } from '../store'
import { isLate } from '../lib/metrics'
import { count, dayShort, money, plural, STATUS, time } from '../lib/format'

const route = useRoute()
const router = useRouter()
const show = computed({
  get: () => route.query.show ?? '',
  set: (v) => router.replace({ query: v ? { show: v } : {} }),
})
const query = ref('')
const limit = ref(50)
watch([show, query, () => session.branch], () => (limit.value = 50))

const rows = computed(() => {
  let list = show.value === 'late' ? late.value : scoped.value
  if (STATUS[show.value]) list = list.filter((o) => o.status === show.value)
  const q = query.value.trim().toLowerCase().replace('#', '')
  if (q) list = list.filter((o) => String(o.number) === q || o.guest.toLowerCase().includes(q))
  return list.toReversed()
})
</script>

<template>
  <h1>Orders</h1>
  <div class="row">
    <label class="row">Show
      <select v-model="show" class="pill">
        <option value="">All orders</option>
        <option value="late">Late now</option>
        <option v-for="(s, key) in STATUS" :key="key" :value="key">{{ s.label }}</option>
      </select>
    </label>
    <input v-model="query" type="search" placeholder="Order number or guest" aria-label="Search orders by number or guest" />
  </div>
  <Card :title="plural(rows.length, 'order')" :empty="!rows.length" empty-text="No orders match. Change the filter or the search.">
    <div class="table-wrap">
      <table>
        <thead><tr><th>Order</th><th>Guest</th><th>Branch</th><th>Items</th><th>Via</th><th>Placed</th><th>Status</th><th class="r">Total incl. est. tax</th></tr></thead>
        <tbody>
          <tr v-for="o in rows.slice(0, limit)" :key="o.id">
            <td class="num">#{{ o.number }}</td>
            <td>{{ o.guest }}</td>
            <td>{{ branchBySlug(o.store).name }}</td>
            <td>{{ o.lines.map((l) => `${l.qty} × ${l.name}`).join(', ') }}</td>
            <td>{{ o.channel }}</td>
            <td>{{ dayShort(o.day) }}, {{ time(o.placedAt) }}</td>
            <td><StatusChip :status="o.status" :late="isLate(o, now)" /></td>
            <td class="r" style="color: var(--accent-text); font-weight: 700">{{ money(o.subtotal + o.tax) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="rows.length > limit" style="margin-top: 16px"><button class="btn sec" @click="limit += 50">Show more ({{ count(rows.length - limit) }} left)</button></p>
  </Card>
</template>

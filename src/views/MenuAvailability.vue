<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Card from '../components/Card.vue'
import { branchBySlug, items, scopedBranches, session } from '../store'
import { plural } from '../lib/format'

const route = useRoute()
const router = useRouter()
const soldOnly = computed(() => route.query.show === 'soldout')
const query = ref('')
const branch = computed(() => (session.branch === 'all' ? null : branchBySlug(session.branch)))

const soldAt = (slug) => scopedBranches.value.filter((b) => b.soldOut.includes(slug))
const groups = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = items.filter((i) => i.name.toLowerCase().includes(q) && (!soldOnly.value || soldAt(i.slug).length))
  return [...new Set(list.map((i) => i.categoryName))].map((name) => ({ name, items: list.filter((i) => i.categoryName === name) }))
})
function toggle(slug) {
  const at = branch.value.soldOut.indexOf(slug)
  if (at < 0) branch.value.soldOut.push(slug)
  else branch.value.soldOut.splice(at, 1)
}
</script>

<template>
  <h1>Sold out</h1>
  <p v-if="!branch" class="muted">Choose a branch in the top bar to change availability. This view shows where each item is sold out.</p>
  <div class="row">
    <input v-model="query" type="search" placeholder="Find an item" aria-label="Find an item" />
    <label class="row"><input type="checkbox" :checked="soldOnly" @change="router.replace({ query: soldOnly ? {} : { show: 'soldout' } })" /> Sold out only</label>
  </div>
  <Card v-if="!groups.length" empty empty-text="No items match." />
  <Card v-for="g in groups" :key="g.name" :title="g.name">
    <div class="table-wrap">
      <table>
        <tbody>
          <tr v-for="i in g.items" :key="i.slug">
            <td>{{ i.name }}</td>
            <td class="r">
              <button v-if="branch" class="switch" role="switch" :aria-checked="!branch.soldOut.includes(i.slug)" :aria-label="`${i.name} available`" @click="toggle(i.slug)">
                <i />{{ branch.soldOut.includes(i.slug) ? 'Sold out' : 'Available' }}
              </button>
              <span v-else-if="soldAt(i.slug).length" class="chip t-preparing" :title="soldAt(i.slug).map((b) => b.name).join(', ')">Sold out at {{ plural(soldAt(i.slug).length, 'branch', 'branches') }}</span>
              <span v-else class="muted">Available everywhere</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </Card>
</template>

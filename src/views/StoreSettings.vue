<script setup>
import { computed, reactive, ref } from 'vue'
import Card from '../components/Card.vue'
import { branch, items, resetDemo } from '../store'

const form = reactive({ opensAt: branch.value.opensAt, closesAt: branch.value.closesAt, prepMinutes: branch.value.prepMinutes })
const saved = ref(false)
function save() {
  Object.assign(branch.value, form)
  saved.value = true
}

const query = ref('')
const found = computed(() => {
  const q = query.value.trim().toLowerCase()
  // Without a search, show only what is sold out.
  return items.filter((i) => (q ? i.name.toLowerCase().includes(q) : branch.value.soldOut.includes(i.slug)))
})
function toggle(slug) {
  const list = branch.value.soldOut
  branch.value.soldOut = list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]
}
</script>

<template>
  <h1>Store</h1>
  <Card title="Online ordering">
    <button class="switch" role="switch" :aria-checked="!branch.paused" @click="branch.paused = !branch.paused">
      <i />{{ branch.paused ? 'Paused' : 'Taking orders' }}
    </button>
  </Card>

  <Card title="Sold out">
    <input v-model="query" type="search" placeholder="Search an item to mark it" aria-label="Search menu items" style="width: 100%" />
    <div v-for="i in found" :key="i.slug" class="line row between">
      <span>{{ i.name }} <span class="muted">{{ i.categoryName }}</span></span>
      <button class="switch" role="switch" :aria-checked="!branch.soldOut.includes(i.slug)" :aria-label="`${i.name} available`" @click="toggle(i.slug)">
        <i />{{ branch.soldOut.includes(i.slug) ? 'Sold out' : 'Available' }}
      </button>
    </div>
    <p v-if="!found.length" class="state">{{ query ? 'No items match.' : 'Nothing is sold out.' }}</p>
  </Card>

  <Card title="Hours and prep time">
    <form class="row" @submit.prevent="save" @input="saved = false">
      <label class="row">Opens <input v-model="form.opensAt" type="time" required /></label>
      <label class="row">Closes <input v-model="form.closesAt" type="time" required /></label>
      <label class="row">Prep minutes <input v-model.number="form.prepMinutes" type="number" min="5" max="90" required /></label>
      <button class="btn">Save</button>
      <span role="status" class="muted">{{ saved ? 'Saved.' : '' }}</span>
    </form>
  </Card>

  <p><button class="btn sec" @click="resetDemo">Reset demo data</button></p>
</template>

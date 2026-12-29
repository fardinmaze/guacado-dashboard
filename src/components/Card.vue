<script setup>
// Every card has the same loading, empty and error states. Add ?state=loading, ?state=empty
// or ?state=error to the address to preview them.
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps({ title: String, loading: Boolean, error: Boolean, empty: Boolean, emptyText: { type: String, default: 'Nothing to show for this period.' } })
const emit = defineEmits(['retry'])
const route = useRoute()
const router = useRouter()
const state = computed(() => {
  const forced = route.query.state
  if (forced === 'loading' || props.loading) return 'loading'
  if (forced === 'error' || props.error) return 'error'
  if (forced === 'empty' || props.empty) return 'empty'
  return 'ready'
})
function retry() {
  emit('retry')
  router.replace({ query: { ...route.query, state: undefined } })
}
</script>

<template>
  <section class="card">
    <header v-if="title">
      <h2>{{ title }}</h2>
      <slot name="aside" />
    </header>
    <div v-if="state === 'loading'" class="skeleton" role="status"><span class="sr">Loading</span></div>
    <div v-else-if="state === 'error'" class="state" role="alert">
      <p>Could not load this. Check the connection and try again.</p>
      <button class="btn sec" @click="retry">Try again</button>
    </div>
    <div v-else-if="state === 'empty'" class="state">{{ emptyText }}</div>
    <slot v-else />
  </section>
</template>

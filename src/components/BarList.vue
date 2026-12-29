<script setup>
import { computed } from 'vue'

const props = defineProps({ rows: Array, format: { type: Function, default: String }, two: Boolean, numbered: Boolean })
const max = computed(() => Math.max(1, ...props.rows.map((r) => r.value)))
</script>

<template>
  <ol class="bars" :class="{ two }">
    <li v-for="(r, i) in rows" :key="r.label" :title="`${r.label}: ${format(r.value)}`">
      <span>{{ numbered ? `${i + 1}. ` : '' }}{{ r.label }}</span>
      <span class="track"><i :style="{ width: `${(r.value / max) * 100}%` }" /></span>
      <span class="num r">{{ format(r.value) }}</span>
    </li>
  </ol>
</template>

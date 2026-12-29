<script setup>
import { computed } from 'vue'
import { percent } from '../lib/format'

const props = defineProps({
  rows: { type: Array, required: true }, // [{ label, value }], at most four
  format: { type: Function, default: String },
  centre: String,
})
const C = 2 * Math.PI * 56
const total = computed(() => props.rows.reduce((s, r) => s + r.value, 0))
const slices = computed(() => {
  let used = 0
  return props.rows.map((r, i) => {
    const share = r.value / total.value
    const slice = { ...r, share, color: `var(--chart-${i + 1})`, dash: `${Math.max(share * C - 2, 0)} ${C}`, offset: -used * C }
    used += share
    return slice
  })
})
</script>

<template>
  <div class="donut">
    <svg width="150" height="150" viewBox="0 0 150 150" role="img" :aria-label="slices.map((s) => `${s.label} ${percent(s.share)}`).join(', ')">
      <circle v-for="s in slices" :key="s.label" cx="75" cy="75" r="56" fill="none" :stroke="s.color" stroke-width="22" :stroke-dasharray="s.dash" :stroke-dashoffset="s.offset" transform="rotate(-90 75 75)">
        <title>{{ s.label }}: {{ format(s.value) }} ({{ percent(s.share) }})</title>
      </circle>
      <text x="75" y="80" text-anchor="middle" style="fill: var(--ink); font: 800 18px var(--f-display)">{{ centre }}</text>
    </svg>
    <ul>
      <li v-for="s in slices" :key="s.label">
        <i :style="{ background: s.color }" />
        <span>{{ s.label }}</span>
        <span class="num">{{ percent(s.share) }} · {{ format(s.value) }}</span>
      </li>
    </ul>
  </div>
</template>

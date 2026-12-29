<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  points: { type: Array, required: true }, // [{ label, value }]
  format: { type: Function, default: String },
  axisFormat: { type: Function, default: null },
  height: { type: Number, default: 220 },
  spark: Boolean,
  label: String,
})
const box = ref(null)
const width = ref(300)
let observer
onMounted(() => {
  observer = new ResizeObserver(([e]) => (width.value = Math.max(e.contentRect.width, 40)))
  observer.observe(box.value)
})
onUnmounted(() => observer?.disconnect())

const pad = computed(() => (props.spark ? { l: 2, r: 4, t: 4, b: 4 } : { l: 46, r: 8, t: 8, b: 24 }))
const max = computed(() => {
  const top = Math.max(1, ...props.points.map((p) => p.value))
  const step = 10 ** Math.floor(Math.log10(top))
  return [1, 2, 4, 5, 10].map((m) => m * step).find((v) => v >= top)
})
const x = (i) => pad.value.l + (i / Math.max(1, props.points.length - 1)) * (width.value - pad.value.l - pad.value.r)
const y = (v) => pad.value.t + (1 - v / max.value) * (props.height - pad.value.t - pad.value.b)
const path = computed(() => props.points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(''))
const ticks = computed(() => [0, 0.5, 1].map((t) => t * max.value))
const xTicks = computed(() => {
  const n = props.points.length
  const step = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(width.value / 80))))
  return props.points.map((p, i) => ({ ...p, i })).filter((p) => (n - 1 - p.i) % step === 0)
})

const hover = ref(null)
function move(e) {
  const rect = box.value.getBoundingClientRect()
  const t = (e.clientX - rect.left - pad.value.l) / (rect.width - pad.value.l - pad.value.r)
  hover.value = Math.min(props.points.length - 1, Math.max(0, Math.round(t * (props.points.length - 1))))
}
const shown = computed(() => (hover.value == null ? null : props.points[hover.value]))
</script>

<template>
  <div ref="box" class="chart" @pointermove="!spark && move($event)" @pointerleave="hover = null">
    <svg :height="height" :viewBox="`0 0 ${width} ${height}`" role="img" :aria-label="label">
      <template v-if="!spark">
        <g v-for="t in ticks" :key="t">
          <line :x1="pad.l" :x2="width - pad.r" :y1="y(t)" :y2="y(t)" stroke="var(--line)" stroke-dasharray="3 3" />
          <text :x="pad.l - 6" :y="y(t) + 4" text-anchor="end">{{ (axisFormat ?? format)(t) }}</text>
        </g>
        <text v-for="p in xTicks" :key="p.i" :x="x(p.i)" :y="height - 6" :text-anchor="p.i === points.length - 1 ? 'end' : p.i === 0 ? 'start' : 'middle'">{{ p.label }}</text>
      </template>
      <path :d="path" fill="none" stroke="var(--chart-1)" stroke-width="2" stroke-linejoin="round" />
      <circle v-if="points.length === 1 || spark" :cx="x(points.length - 1)" :cy="y(points.at(-1)?.value ?? 0)" r="3" fill="var(--chart-1)" />
      <template v-if="shown">
        <line :x1="x(hover)" :x2="x(hover)" :y1="pad.t" :y2="height - pad.b" stroke="var(--line-strong)" />
        <circle :cx="x(hover)" :cy="y(shown.value)" r="4" fill="var(--chart-1)" stroke="var(--surface-raised)" stroke-width="2" />
      </template>
    </svg>
    <div v-if="shown" class="tip" :style="{ left: `clamp(60px, ${x(hover)}px, calc(100% - 60px))`, top: `${y(shown.value)}px` }">
      {{ shown.label }}: <strong>{{ format(shown.value) }}</strong>
    </div>
  </div>
</template>

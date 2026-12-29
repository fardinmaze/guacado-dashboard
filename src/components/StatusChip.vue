<script setup>
import { computed } from 'vue'
import { Bell, Flame, ShoppingBag, Check, X, AlarmClock } from '@lucide/vue'
import { STATUS } from '../lib/format'

const props = defineProps({ status: String, late: Boolean })
const icons = { new: Bell, preparing: Flame, ready: ShoppingBag, done: Check, cancelled: X }
const info = computed(() => STATUS[props.status])
</script>

<template>
  <span class="row" style="gap: 4px">
    <span class="chip" :class="`t-${info.tone}`"><component :is="icons[info.tone]" :size="12" />{{ info.label }}</span>
    <span v-if="late" class="chip t-late"><AlarmClock :size="12" />Late</span>
  </span>
</template>

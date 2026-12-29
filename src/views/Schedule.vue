<script setup>
import { computed, ref } from 'vue'
import { assign, fillWeek, schedule, team, today } from '../store'
import { blocker, canWork, DAYS, SHIFTS, slotsFor, weekDates, weekStart } from '../lib/schedule'
import { addDays } from '../lib/time'
import { dayShort, plural } from '../lib/format'

const offset = ref(0)
const start = computed(() => addDays(weekStart(today.value), offset.value * 7))
const picked = ref(DAYS.map((_, i) => addDays(weekStart(today.value), i)).indexOf(today.value))
const dates = computed(() => weekDates(start.value))
const date = computed(() => dates.value[picked.value])

const person = (id) => team.value.find((p) => p.id === id)
const openOn = (d) => slotsFor(d).filter((s) => !person(schedule.value[s.key])).length
const openInWeek = computed(() => dates.value.reduce((n, d) => n + openOn(d), 0))

const shifts = computed(() =>
  SHIFTS.map((shift) => ({
    ...shift,
    slots: slotsFor(date.value)
      .filter((s) => s.shift === shift.id)
      .map((slot) => {
        const current = person(schedule.value[slot.key])
        const options = canWork(team.value, slot, schedule.value)
        // Keep an assigned person listed even if a later change means they no longer fit.
        const problem = current ? blocker(current, slot, schedule.value) : null
        if (current && problem) options.unshift(current)
        return { ...slot, id: current?.id ?? '', options, problem }
      }),
  })),
)
</script>

<template>
  <div class="row between">
    <div>
      <h1>Schedule</h1>
      <p class="muted" role="status">{{ dayShort(start) }} to {{ dayShort(dates[6]) }} · {{ openInWeek ? `${plural(openInWeek, 'position')} unfilled` : 'Fully staffed' }}</p>
    </div>
    <div class="row">
      <button class="btn sec" :disabled="offset <= 0" aria-label="Previous week" @click="offset--">←</button>
      <button class="btn sec" :disabled="offset >= 4" aria-label="Next week" @click="offset++">→</button>
      <button class="btn" :disabled="!openInWeek" @click="fillWeek(start)">Auto-fill week</button>
    </div>
  </div>

  <div class="days" role="group" aria-label="Day">
    <button v-for="(d, i) in dates" :key="d" :aria-pressed="picked === i" @click="picked = i">
      <strong>{{ DAYS[i] }}</strong>
      <small>{{ openOn(d) ? `${openOn(d)} open` : 'Full' }}</small>
    </button>
  </div>

  <section v-for="s in shifts" :key="s.id" class="card">
    <header><h2>{{ s.label }}</h2><span class="muted">{{ s.time }}</span></header>
    <label v-for="slot in s.slots" :key="slot.key" class="slot">
      <span>{{ slot.skill }}</span>
      <select class="pill" :class="{ gap: !slot.id }" :value="slot.id" @change="assign(slot.key, $event.target.value)">
        <option value="">{{ slot.options.length ? 'Open: choose who' : 'Open: no one available' }}</option>
        <option v-for="p in slot.options" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>
      <span v-if="slot.problem" class="chip t-late">{{ slot.problem }}</span>
    </label>
  </section>
  <p class="muted">Lists only show people with the skill who are free and within their weekly hours.</p>
</template>

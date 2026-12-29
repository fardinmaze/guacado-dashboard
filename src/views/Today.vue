<script setup>
import { computed } from 'vue'
import Card from '../components/Card.vue'
import { active, branch, late, now, schedule, team, todays, today } from '../store'
import { summarize } from '../lib/metrics'
import { SHIFTS, slotsFor } from '../lib/schedule'
import { dayLabel, money, plural } from '../lib/format'
import { wallParts } from '../lib/time'

const stats = computed(() => summarize(todays.value))
const greeting = computed(() => {
  const h = wallParts(now.value).h
  return h < 4 || h >= 17 ? 'Good evening' : h < 12 ? 'Good morning' : 'Good afternoon'
})
const nameOf = (id) => team.value.find((p) => p.id === id)?.name
const shifts = computed(() =>
  SHIFTS.map((s) => {
    const slots = slotsFor(today.value).filter((x) => x.shift === s.id)
    const people = slots.map((x) => ({ skill: x.skill, name: nameOf(schedule.value[x.key]) }))
    return { ...s, people, open: people.filter((p) => !p.name).length }
  }),
)
const alerts = computed(() => {
  const list = []
  const gaps = shifts.value.reduce((n, s) => n + s.open, 0)
  const fresh = active.value.filter((o) => o.status === 'RECEIVED').length
  if (late.value.length) list.push({ tone: 'late', text: `${plural(late.value.length, 'order')} past pickup time`, to: '/orders' })
  if (gaps) list.push({ tone: 'preparing', text: `${plural(gaps, 'position')} unfilled today`, to: '/schedule' })
  if (fresh) list.push({ tone: 'new', text: `${plural(fresh, 'new order')} to start`, to: '/orders' })
  if (branch.value.paused) list.push({ tone: 'preparing', text: 'Online ordering is paused', to: '/store' })
  if (branch.value.soldOut.length) list.push({ tone: 'done', text: `${plural(branch.value.soldOut.length, 'item')} sold out`, to: '/store' })
  return list
})
</script>

<template>
  <div>
    <h1>{{ greeting }}</h1>
    <p class="muted">{{ branch.name }} · {{ dayLabel(today) }}</p>
  </div>

  <div class="grid stats">
    <section class="card"><p class="muted">Sales today</p><p class="big">{{ money(stats.sales) }}</p></section>
    <section class="card"><p class="muted">Orders today</p><p class="big">{{ stats.orders }}</p></section>
    <section class="card"><p class="muted">In progress</p><p class="big">{{ active.length }}</p></section>
  </div>

  <Card title="Needs attention" :empty="!alerts.length" empty-text="All clear.">
    <div class="grid tight">
      <RouterLink v-for="a in alerts" :key="a.text" :to="a.to" class="alert" :class="`t-${a.tone}`">
        <strong>{{ a.text }}</strong><span aria-hidden="true">→</span>
      </RouterLink>
    </div>
  </Card>

  <Card title="On shift today">
    <template #aside><RouterLink to="/schedule">Edit schedule</RouterLink></template>
    <div v-for="s in shifts" :key="s.id" class="line">
      <p><strong>{{ s.label }}</strong> <span class="muted">{{ s.time }}</span></p>
      <p class="row">
        <span v-for="(p, i) in s.people" :key="i" class="chip" :class="p.name ? 't-done' : 't-cancelled'">{{ p.name ?? 'Open' }} · {{ p.skill }}</span>
      </p>
    </div>
  </Card>
</template>

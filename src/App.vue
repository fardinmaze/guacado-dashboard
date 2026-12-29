<script setup>
import { branches, demoClock, now, session } from './store'
import { time } from './lib/format'

const NAV = [['/', 'Today'], ['/orders', 'Orders'], ['/team', 'Team'], ['/schedule', 'Schedule'], ['/store', 'Store']]
const open = branches.filter((b) => !b.comingSoon)
</script>

<template>
  <header class="top">
    <img src="/logos/guacado-wordmark.webp" alt="Guacado Mexican Grill" />
    <nav aria-label="Main">
      <RouterLink v-for="[to, label] in NAV" :key="to" :to="to">{{ label }}</RouterLink>
    </nav>
    <select v-model="session.branch" class="pill" aria-label="Your branch">
      <option v-for="b in open" :key="b.slug" :value="b.slug">{{ b.name }}, {{ b.city }}</option>
    </select>
  </header>
  <main>
    <RouterView :key="session.branch" />
  </main>
  <footer>Manager demo · sample orders and staff · {{ time(now) }} ET{{ demoClock ? ' (demo clock)' : '' }}</footer>
</template>

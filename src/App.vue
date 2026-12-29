<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LayoutDashboard, ChefHat, ReceiptText, Store, Ban, Bell, Menu, PanelLeft, ExternalLink, RotateCcw } from '@lucide/vue'
import { active, branches, demoClock, late, now, resetDemo, scopedBranches, session, setRole } from './store'
import { time } from './lib/format'

const route = useRoute()
const router = useRouter()
const NAV = [
  { to: '/', label: 'Overview', hint: 'Sales and alerts', icon: LayoutDashboard },
  { to: '/live', label: 'Live orders', hint: 'Today’s queue', icon: ChefHat },
  { to: '/orders', label: 'Orders', hint: 'Search history', icon: ReceiptText },
  { to: '/branches', label: 'Branches', hint: 'Pause, hours, tax', icon: Store },
  { to: '/menu', label: 'Sold out', hint: 'Item availability', icon: Ban },
]
const nav = computed(() =>
  NAV.filter((n) => router.resolve(n.to).meta.roles?.includes(session.role) ?? true),
)
const narrow = ref(false)
const drawer = ref(false)
watch(() => route.fullPath, () => (drawer.value = false))

const open = computed(() => branches.filter((b) => !b.comingSoon))
const alerts = computed(() => late.value.length + active.value.filter((o) => o.status === 'RECEIVED').length + scopedBranches.value.filter((b) => b.paused).length)

function changeRole(event) {
  setRole(event.target.value)
  const roles = route.meta.roles
  if (roles && !roles.includes(session.role)) router.push('/live')
}

const query = ref('')
const searchInput = ref(null)
const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  const pages = nav.value.filter((n) => n.label.toLowerCase().includes(q)).map((n) => ({ label: n.label, to: n.to }))
  const found = session.role === 'owner'
    ? open.value.filter((b) => `${b.name} ${b.city} ${b.state}`.toLowerCase().includes(q)).map((b) => ({ label: `${b.name}, ${b.city}`, branch: b.slug }))
    : []
  return [...pages, ...found].slice(0, 8)
})
function go(result) {
  if (result.branch) session.branch = result.branch
  query.value = ''
  searchInput.value.blur()
  router.push(result.to ?? '/')
}
function hotkey(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchInput.value?.focus()
  }
  if (e.key === 'Escape') {
    query.value = ''
    drawer.value = false
  }
}
onMounted(() => addEventListener('keydown', hotkey))
onUnmounted(() => removeEventListener('keydown', hotkey))
</script>

<template>
  <div class="shell" :class="{ narrow, drawer }">
    <aside class="side">
      <div class="logo">
        <img v-if="narrow" src="/logos/guacado-badge.webp" alt="Guacado Mexican Grill" />
        <img v-else src="/logos/guacado-wordmark.webp" alt="Guacado Mexican Grill" />
      </div>
      <nav aria-label="Main">
        <RouterLink v-for="n in nav" :key="n.to" :to="n.to" class="nav">
          <component :is="n.icon" :size="20" :stroke-width="1.75" />
          <span>{{ n.label }}<small>{{ n.hint }}</small></span>
        </RouterLink>
      </nav>
      <div class="end">
        <a class="nav" href="https://guacadomexican.com" target="_blank" rel="noopener"><ExternalLink :size="20" /><span>Public site</span></a>
        <button class="nav" @click="resetDemo"><RotateCcw :size="20" /><span>Reset demo</span></button>
        <button class="nav collapse" :aria-pressed="narrow" @click="narrow = !narrow"><PanelLeft :size="20" /><span>{{ narrow ? 'Expand' : 'Collapse' }}</span></button>
      </div>
    </aside>
    <button class="scrim" aria-label="Close menu" @click="drawer = false" />
    <div>
      <div class="top">
        <button class="icon-btn menu-btn" aria-label="Open menu" @click="drawer = true"><Menu /></button>
        <label class="sr" for="branch">Branch</label>
        <select id="branch" v-model="session.branch" class="pill" :disabled="session.role !== 'owner'">
          <option v-if="session.role === 'owner'" value="all">All branches ({{ open.length }})</option>
          <option v-for="b in open" :key="b.slug" :value="b.slug">{{ b.name }}, {{ b.city }}</option>
        </select>
        <div class="search">
          <input ref="searchInput" v-model="query" type="search" placeholder="Search pages and branches (Ctrl K)" aria-label="Search pages and branches" @keydown.enter="results[0] && go(results[0])" />
          <ul v-if="results.length">
            <li v-for="r in results" :key="r.label"><a href="#" @click.prevent="go(r)">{{ r.label }}</a></li>
          </ul>
        </div>
        <div class="spacer" />
        <span class="muted wide num">{{ time(now) }} ET<span v-if="demoClock" class="chip t-done" title="Branches are quiet right now, so the demo shows an evening rush."> Demo clock</span></span>
        <RouterLink class="bell" :to="session.role === 'kitchen' ? '/live' : '/'" :aria-label="`${alerts} items need attention`">
          <Bell :size="20" /><b v-if="alerts">{{ alerts }}</b>
        </RouterLink>
        <label class="sr" for="role">Demo role</label>
        <select id="role" class="pill" :value="session.role" @change="changeRole">
          <option value="owner">Owner</option>
          <option value="manager">Manager</option>
          <option value="kitchen">Kitchen</option>
        </select>
      </div>
      <main>
        <RouterView />
      </main>
      <footer>
        <span>© {{ new Date(now).getFullYear() }} Guacado Mexican Grill</span>
        <span>Demo with sample orders. No real sales or guest data.</span>
      </footer>
    </div>
  </div>
</template>

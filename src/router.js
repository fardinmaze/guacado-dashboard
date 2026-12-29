import { createRouter, createWebHistory } from 'vue-router'
import Today from './views/Today.vue'
import LiveOrders from './views/LiveOrders.vue'
import Team from './views/Team.vue'
import Schedule from './views/Schedule.vue'
import StoreSettings from './views/StoreSettings.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Today },
    { path: '/orders', component: LiveOrders },
    { path: '/team', component: Team },
    { path: '/schedule', component: Schedule },
    { path: '/store', component: StoreSettings },
    { path: '/:rest(.*)', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

import { createRouter, createWebHistory } from 'vue-router'
import Overview from './views/Overview.vue'
import LiveOrders from './views/LiveOrders.vue'
import Orders from './views/Orders.vue'
import Branches from './views/Branches.vue'
import MenuAvailability from './views/MenuAvailability.vue'
import { session } from './store'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Overview, meta: { title: 'Overview', roles: ['owner', 'manager'] } },
    { path: '/live', component: LiveOrders, meta: { title: 'Live orders' } },
    { path: '/orders', component: Orders, meta: { title: 'Orders', roles: ['owner', 'manager'] } },
    { path: '/branches', component: Branches, meta: { title: 'Branches', roles: ['owner', 'manager'] } },
    { path: '/menu', component: MenuAvailability, meta: { title: 'Sold out' } },
    { path: '/:rest(.*)', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  if (to.meta.roles && !to.meta.roles.includes(session.role)) return '/live'
})

export default router

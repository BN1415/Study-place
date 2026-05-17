import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue')
  },
  {
    path: '/records',
    name: 'Records',
    component: () => import('../views/Records.vue')
  },
  {
    path: '/stats',
    name: 'Stats',
    component: () => import('../views/Stats.vue')
  },
  {
    path: '/pomodoro',
    name: 'Pomodoro',
    component: () => import('../views/Pomodoro.vue')
  },
  {
    path: '/goals',
    name: 'Goals',
    component: () => import('../views/Goals.vue')
  },
  {
    path: '/quotes',
    name: 'Quotes',
    component: () => import('../views/Quotes.vue')
  },
  {
    path: '/countdowns',
    name: 'Countdowns',
    component: () => import('../views/Countdowns.vue')
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
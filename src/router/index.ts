import { seiseiOnly } from '@/purchase'
import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition ?? { top: 0, left: 0 }
  },
  routes: [
    {
      name: 'Main',
      path: '',
      component: () => import('@/view/Main.vue'),
    },
    {
      name: 'Mallakto',
      path: '/mallakto',
      component: () => import('@/view/Mallakto.vue'),
    },
    seiseiOnly
      ? { name: 'Hood', path: '/hood', redirect: { name: 'Mallakto' } }
      : { name: 'Hood', path: '/hood', component: () => import('@/view/Hood.vue') },
    {
      name: 'Faq',
      path: '/faq',
      component: () => import('@/view/FAQ.vue'),
    },
  ],
})

export default router

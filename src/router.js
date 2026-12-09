import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', component: () => import('./views/HomeView.vue'), meta: { title: '設計眼力比一比' } },
  { path: '/play', component: () => import('./views/PlayView.vue'), meta: { title: '作答中・設計眼力比一比' } },
  { path: '/board', component: () => import('./views/BoardView.vue'), meta: { title: '排行榜・設計眼力比一比' } },
  { path: '/stage', component: () => import('./views/BoardView.vue'), props: { stage: true }, meta: { title: '投影排行榜・設計眼力比一比', bare: true } },
  { path: '/admin', component: () => import('./views/AdminView.vue'), meta: { title: '題庫管理・設計眼力比一比' } },
  { path: '/:p(.*)*', component: () => import('./views/NotFound.vue'), meta: { title: '找不到頁面・設計眼力比一比' } },
]

export const router = createRouter({
  history: import.meta.env.VITE_ARTIFACT ? createWebHashHistory() : createWebHistory(),
  routes,
  scrollBehavior: (to, from, saved) => saved || { top: 0 },
})
router.afterEach((to) => { document.title = to.meta.title || '設計眼力比一比' })

import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import SearchView from '../views/SearchView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/search',
      name: 'search',
      component: SearchView,
    },
    // --- 新增以下两个占位路由，防止控制台报黄字警告 ---
    {
      path: '/explore',
      name: 'explore',
      component: () => import('../views/HomeView.vue'), // 暂时先指向首页或者写个新组件
    },
    {
      path: '/library',
      name: 'library',
      component: () => import('../views/HomeView.vue'), // 暂时先指向首页
    },
    {
      path: '/playlist/:id',
      name: 'playlist',
      component: () => import('../views/PlaylistView.vue'),
    },
  ],
})

export default router

import { createRouter, createWebHistory } from 'vue-router'
// 1. 引入刚才创建的组件
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      // 2. 使用这个组件
      component: HomeView,
    },
  ],
})

export default router

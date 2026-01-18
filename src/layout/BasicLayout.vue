<script setup lang="ts">
import { RouterView } from 'vue-router'
import Footer from '@/components/layout/Footer.vue'
import Header from '@/components/layout/Header.vue' // 引入新Header
import AudioPlayer from '@/components/player/AudioPlayer.vue'
</script>

<template>
  <div
    class="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-300 font-sans"
  >
    <AudioPlayer />

    <Header />

    <main class="flex-1 w-full pb-24 max-w-7xl mx-auto px-4 sm:px-6 pt-6">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <Footer />
  </div>
</template>

<style>
/* 全局页面切换动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

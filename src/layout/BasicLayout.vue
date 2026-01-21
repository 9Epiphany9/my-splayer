<script setup lang="ts">
import { RouterView } from 'vue-router'
import Footer from '@/components/layout/Footer.vue'
import Header from '@/components/layout/Header.vue'
import AudioPlayer from '@/components/player/AudioPlayer.vue'
import FullScreenPlayer from '@/components/player/FullScreenPlayer.vue'
import PlaylistDrawer from '@/components/player/PlaylistDrawer.vue'
const showLyrics = ref(false) // 控制抽屉开关
const showPlaylist = ref(false)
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

    <n-drawer v-model:show="showLyrics" placement="bottom" height="100vh" class="bg-gray-900">
      <n-drawer-content :closable="false" body-content-style="padding: 0;">
        <FullScreenPlayer @close="showLyrics = false" @toggle-playlist="showPlaylist = true" />
      </n-drawer-content>
    </n-drawer>

    <PlaylistDrawer v-model:show="showPlaylist" />

    <Footer
      @click-cover="showLyrics = !showLyrics"
      @toggle-playlist="showPlaylist = !showPlaylist"
    />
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

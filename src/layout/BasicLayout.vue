<script setup lang="ts">
import { RouterView } from 'vue-router'
import Footer from '@/components/layout/Footer.vue'
import { useTheme } from '@/hooks/useTheme'
import { Sun, Moon } from 'lucide-vue-next'
import AudioPlayer from '@/components/player/AudioPlayer.vue'
const { isDark, toggleTheme } = useTheme()
</script>

<template>
  <div
    class="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-300"
  >
    <header
      class="h-16 flex items-center justify-between px-6 border-b border-gray-200 dark:border-gray-800"
    >
      <h1 class="text-xl font-bold text-green-600 dark:text-green-400">SPlayer</h1>

      <button
        @click="toggleTheme()"
        class="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition"
      >
        <Moon v-if="!isDark" class="w-5 h-5 text-gray-600" />
        <Sun v-else class="w-5 h-5 text-yellow-400" />
      </button>
    </header>

    <main class="flex-1 w-full pb-24">
      <RouterView />
    </main>

    <Footer />
    <AudioPlayer />
  </div>
</template>

<script setup lang="ts">
import { Play, Pause, SkipBack, SkipForward, ListMusic } from 'lucide-vue-next' // 引入图标

import { usePlayerStore } from '@/stores/player'
const playerStore = usePlayerStore()
</script>

<template>
  <div
    class="fixed bottom-0 w-full h-20 bg-white/80 dark:bg-gray-900/90 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800 z-50 text-gray-900 dark:text-white px-4 sm:px-8 transition-colors duration-300"
  >
    <div class="flex items-center justify-between h-full max-w-7xl mx-auto">
      <div class="flex items-center gap-3 w-1/3 min-w-0">
        <img
          v-if="playerStore.currentSong"
          :src="playerStore.currentCover"
          class="w-12 h-12 rounded-lg shadow-md object-cover border border-gray-200 dark:border-gray-700"
        />
        <div
          v-else
          class="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
        ></div>

        <div class="flex flex-col min-w-0">
          <span
            class="font-bold text-sm truncate cursor-pointer hover:text-green-500 dark:hover:text-green-400 transition"
          >
            {{ playerStore.currentSong?.name || 'SPlayer - 未播放' }}
          </span>
          <span class="text-xs text-gray-500 dark:text-gray-400 truncate">
            {{ playerStore.currentArtist || '听你想听' }}
          </span>
        </div>
      </div>

      <div class="flex items-center justify-center gap-6 w-1/3">
        <SkipBack
          class="w-6 h-6 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white cursor-pointer transition"
        />

        <button
          @click="playerStore.togglePlay()"
          class="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-400 hover:scale-105 transition shadow-lg shadow-green-500/20"
        >
          <Pause v-if="playerStore.isPlaying" class="w-5 h-5 text-white fill-current" />
          <Play v-else class="w-5 h-5 text-white fill-current ml-0.5" />
        </button>

        <SkipForward
          class="w-6 h-6 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white cursor-pointer transition"
        />
      </div>

      <div class="flex items-center justify-end gap-4 w-1/3">
        <ListMusic
          class="w-5 h-5 text-gray-600 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 cursor-pointer transition"
        />
      </div>
    </div>
  </div>
</template>

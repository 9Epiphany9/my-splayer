<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { usePlayerStore } from '@/stores/player'
import { PlayMode } from '@/types/player'

// 引入图标组件
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ListMusic,
  Volume2,
  VolumeX,
  Repeat,
  Repeat1,
  Shuffle,
} from 'lucide-vue-next'
const showPlaylist = ref(false) // 控制抽屉开关
const playerStore = usePlayerStore()
const emit = defineEmits(['click-cover', 'toggle-playlist'])

// --- 1. 格式化时间 ---
const formatTime = (time: number) => {
  if (!time || isNaN(time)) return '00:00'
  const m = Math.floor(time / 60)
  const s = Math.floor(time % 60)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

// --- 2. 进度条逻辑 ---
const sliderValue = ref(0)

watch(
  () => playerStore.currentTime,
  (newTime) => {
    if (!playerStore.isInteracting) {
      sliderValue.value = newTime
    }
  },
)

const handleUpdate = (val: number) => {
  playerStore.setIsInteracting(true)
  sliderValue.value = val
  playerStore.currentTime = val
}

const onDragEnd = () => {
  if (playerStore.isInteracting) {
    playerStore.seekTo(sliderValue.value)
    playerStore.setIsInteracting(false)
  }
}

// --- 3. 播放模式显示逻辑 ---
const modeIcon = computed(() => {
  if (playerStore.playMode === PlayMode.Loop) return Repeat1
  if (playerStore.playMode === PlayMode.Random) return Shuffle
  return Repeat // 默认列表循环
})

const modeText = computed(() => {
  if (playerStore.playMode === PlayMode.Loop) return '单曲循环'
  if (playerStore.playMode === PlayMode.Random) return '随机播放'
  return '列表循环'
})
</script>

<template>
  <div
    class="fixed bottom-0 w-full h-20 z-50 transition-colors duration-300 bg-white/80 dark:bg-gray-900/90 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800"
  >
    <div
      class="absolute -top-1.5 left-0 w-full px-0 group z-10"
      @mousedown="playerStore.setIsInteracting(true)"
      @mouseup="onDragEnd"
      @touchstart="playerStore.setIsInteracting(true)"
      @touchend="onDragEnd"
    >
      <n-slider
        v-if="playerStore.currentSong"
        :value="sliderValue"
        :max="playerStore.duration || 100"
        :step="1"
        :tooltip="false"
        @update:value="handleUpdate"
        class="!h-1 hover:!h-2 transition-all"
      >
        <template #thumb>
          <div
            class="w-3 h-3 bg-green-500 rounded-full shadow opacity-0 group-hover:opacity-100 transition duration-200"
          ></div>
        </template>
      </n-slider>
    </div>

    <div class="flex items-center justify-between h-full max-w-7xl mx-auto px-4 sm:px-8">
      <div class="flex items-center gap-3 w-1/3 min-w-0">
        <div class="relative group shrink-0 cursor-pointer" @click="$emit('click-cover')">
          <img
            v-if="playerStore.currentSong"
            :src="playerStore.currentCover"
            class="w-12 h-12 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 object-cover"
          />
          <div
            v-else
            class="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center"
          >
            <span class="text-xs text-gray-400">Wait</span>
          </div>
          <div
            class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition rounded-lg flex items-center justify-center"
          ></div>
        </div>

        <div class="flex flex-col min-w-0 mr-4">
          <span
            class="font-bold text-sm truncate cursor-pointer text-gray-900 dark:text-gray-100 hover:text-green-600 dark:hover:text-green-400 transition"
          >
            {{ playerStore.currentSong?.name || 'SPlayer' }}
          </span>
          <span class="text-xs text-gray-500 dark:text-gray-400 truncate">
            {{ playerStore.currentArtist || '未播放音乐' }}
          </span>
        </div>
      </div>

      <div class="flex flex-col items-center justify-center w-1/3 z-20">
        <div class="flex items-center gap-4 sm:gap-6">
          <n-popover trigger="hover" placement="top">
            <template #trigger>
              <n-button quaternary circle size="small" @click="playerStore.toggleMode()">
                <template #icon>
                  <n-icon
                    :component="modeIcon"
                    :class="
                      playerStore.playMode === PlayMode.Random
                        ? 'text-green-500'
                        : 'text-gray-500 dark:text-gray-400'
                    "
                    size="18"
                  />
                </template>
              </n-button>
            </template>
            <span>{{ modeText }}</span>
          </n-popover>

          <n-button quaternary circle size="medium" @click="playerStore.prevSong()">
            <template #icon>
              <n-icon
                :component="SkipBack"
                class="text-gray-600 dark:text-gray-300 hover:text-green-500"
                size="24"
              />
            </template>
          </n-button>

          <button
            @click="playerStore.togglePlay()"
            class="w-10 h-10 rounded-full flex items-center justify-center transition hover:scale-105 active:scale-95 shadow-lg bg-green-500 text-white hover:bg-green-400"
          >
            <n-icon size="20" :component="playerStore.isPlaying ? Pause : Play" class="ml-0.5" />
          </button>

          <n-button quaternary circle size="medium" @click="playerStore.nextSong()">
            <template #icon>
              <n-icon
                :component="SkipForward"
                class="text-gray-600 dark:text-gray-300 hover:text-green-500"
                size="24"
              />
            </template>
          </n-button>

          <div class="w-8"></div>
        </div>

        <div v-if="playerStore.currentSong" class="hidden sm:block mt-1">
          <span class="text-[10px] font-mono text-gray-400">
            {{ formatTime(playerStore.currentTime) }} / {{ formatTime(playerStore.duration) }}
          </span>
        </div>
      </div>

      <div class="flex items-center justify-end gap-3 w-1/3">
        <div class="flex items-center gap-2 group w-32 justify-end">
          <n-button quaternary circle size="small" @click="playerStore.toggleMute()">
            <template #icon>
              <n-icon
                :component="playerStore.isMuted || playerStore.volume === 0 ? VolumeX : Volume2"
                class="text-gray-600 dark:text-gray-300"
              />
            </template>
          </n-button>

          <n-slider
            v-model:value="playerStore.volume"
            :step="1"
            :tooltip="false"
            class="w-20 !mr-2"
          />
        </div>

        <n-button quaternary circle size="small" @click="emit('toggle-playlist')">
          <template #icon>
            <n-icon :component="ListMusic" class="text-gray-600 dark:text-gray-300" />
          </template>
        </n-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(.n-slider-rail) {
  background-color: rgba(156, 163, 175, 0.2);
}
:deep(.n-slider-rail .n-slider-rail__fill) {
  background-color: #22c55e;
}
</style>

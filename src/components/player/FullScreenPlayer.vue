<script setup lang="ts">
import { ref, watch } from 'vue'
import { usePlayerStore } from '@/stores/player'
import LyricScroll from '@/components/player/LyricScroll.vue'
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  ListMusic,
} from 'lucide-vue-next'

// 接收关闭事件
const emit = defineEmits(['close'])
const playerStore = usePlayerStore()

// === 进度条逻辑 (复用 Footer 的防抖逻辑) ===
const sliderValue = ref(0)
const isDragging = ref(false) // 本地拖拽状态

// 格式化时间
const formatTime = (time: number) => {
  if (!time || isNaN(time)) return '00:00'
  const m = Math.floor(time / 60)
  const s = Math.floor(time % 60)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

// 监听进度 (只在非拖拽时同步)
watch(
  () => playerStore.currentTime,
  (newTime) => {
    if (!isDragging.value) {
      sliderValue.value = newTime
    }
  },
)

const handleUpdate = (val: number) => {
  isDragging.value = true
  sliderValue.value = val
}

const handleDragEnd = () => {
  if (isDragging.value) {
    playerStore.seekTo(sliderValue.value)
    // 稍微延迟释放状态，防止界面跳变
    setTimeout(() => {
      isDragging.value = false
    }, 200)
  }
}
</script>

<template>
  <div class="h-full flex flex-col relative overflow-hidden bg-gray-900 text-white">
    <div
      class="absolute inset-0 bg-cover bg-center blur-3xl opacity-50 scale-125 transition-all duration-1000"
      :style="{ backgroundImage: `url(${playerStore.currentCover})` }"
    ></div>
    <div class="absolute inset-0 bg-black/40"></div>
    <div class="relative z-10 flex flex-col h-full px-6 pt-12 pb-8 max-w-5xl mx-auto w-full">
      <div class="flex justify-between items-center mb-8">
        <button
          @click="$emit('close')"
          class="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
        >
          <n-icon :component="ChevronDown" size="24" />
        </button>
        <div class="text-sm text-gray-300 font-medium">正在播放</div>
        <div class="w-10"></div>
      </div>

      <div
        class="flex-1 flex flex-col md:flex-row gap-8 md:gap-16 items-center justify-center min-h-0"
      >
        <div class="w-[70vw] h-[70vw] md:w-[400px] md:h-[400px] flex-shrink-0 relative group">
          <img
            :src="playerStore.currentCover"
            class="w-full h-full rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 transition-transform duration-700"
            :class="playerStore.isPlaying ? 'scale-100' : 'scale-95 opacity-80'"
          />
        </div>

        <div class="flex-1 h-full w-full md:max-w-xl min-h-0">
          <LyricScroll />
        </div>
      </div>

      <div class="mt-8 flex flex-col gap-6">
        <div class="flex justify-between items-end px-2">
          <div>
            <h2 class="text-2xl font-bold truncate pr-4">{{ playerStore.currentSong?.name }}</h2>
            <p class="text-gray-400 text-lg">{{ playerStore.currentArtist }}</p>
          </div>
        </div>

        <div class="flex items-center gap-4 text-xs font-mono text-gray-400">
          <span class="w-10 text-right">{{ formatTime(sliderValue) }}</span>

          <div
            class="flex-1"
            @mousedown="isDragging = true"
            @mouseup="handleDragEnd"
            @touchstart="isDragging = true"
            @touchend="handleDragEnd"
          >
            <n-slider
              v-model:value="sliderValue"
              :max="playerStore.duration || 100"
              :step="1"
              :tooltip="false"
              @update:value="handleUpdate"
            >
              <template #thumb>
                <div class="w-4 h-4 bg-white rounded-full shadow hover:scale-125 transition"></div>
              </template>
            </n-slider>
          </div>

          <span class="w-10">{{ formatTime(playerStore.duration) }}</span>
        </div>

        <div class="flex items-center justify-center gap-10">
          <n-icon
            :component="Shuffle"
            class="text-gray-400 hover:text-white cursor-pointer"
            size="20"
          />

          <n-icon
            :component="SkipBack"
            class="text-gray-200 hover:text-white cursor-pointer"
            size="32"
          />

          <button
            @click="playerStore.togglePlay()"
            class="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-400 hover:scale-105 transition shadow-lg text-white"
          >
            <n-icon
              :component="playerStore.isPlaying ? Pause : Play"
              size="32"
              class="fill-current ml-1"
            />
          </button>

          <n-icon
            :component="SkipForward"
            class="text-gray-200 hover:text-white cursor-pointer"
            size="32"
          />

          <n-icon
            :component="ListMusic"
            class="text-gray-400 hover:text-white cursor-pointer"
            size="20"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 覆盖 Slider 轨道颜色，让它在深色背景更明显 */
:deep(.n-slider-rail) {
  background-color: rgba(255, 255, 255, 0.1);
}
:deep(.n-slider-rail .n-slider-rail__fill) {
  background-color: #22c55e;
}
</style>

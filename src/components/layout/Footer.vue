<script setup lang="ts">
import { ref, watch } from 'vue'
import { usePlayerStore } from '@/stores/player'
// 引入图标组件 (Lucide Vue Next)
import { Play, Pause, SkipBack, SkipForward, ListMusic, Volume2 } from 'lucide-vue-next'

const playerStore = usePlayerStore()

// 格式化时间辅助函数 (秒 -> 03:45)
const formatTime = (time: number) => {
  if (!time || isNaN(time)) return '00:00'
  const m = Math.floor(time / 60)
  const s = Math.floor(time % 60)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

// 本地滑块的值
const sliderValue = ref(0)
// 监听Store的 currentTime 更新滑块值
watch(
  () => playerStore.currentTime,
  (newTime) => {
    if (!playerStore.isInteracting) {
      sliderValue.value = newTime
    }
  },
)
// 用户开始拖拽
const handleUpdate = (val: number) => {
  // 标记: 用户正在交互,停止更新滑块
  playerStore.setIsInteracting(true)
  // 更新本地显示的数字
  sliderValue.value = val
  // 更新Store里的 currentTime (仅显示用)
  playerStore.currentTime = val
}

// 处理松开鼠标 (Commit / Seek)
// 这是一个小坑：Naive UI 没有专门的 @change 事件对应“松手”
// 我们使用 CSS/HTML 原生事件 @change (部分组件库支持) 或者 pointerup
// 经过测试，Naive UI 的 Slider 在松手时会触发一次 update
// 更好的办法：利用 MouseUp 事件监听全文档，或者给 slider 加 wrapper

// 🔥 终极方案：直接用 @dragend (Naive UI 透传原生事件) 或者 wrapper
const onDragEnd = () => {
  // 只有当真正交互过才触发
  if (playerStore.isInteracting) {
    playerStore.seekTo(sliderValue.value) // 发送跳转信号
    playerStore.setIsInteracting(false) // 恢复自动更新
  }
}
const emit = defineEmits(['click-cover'])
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
        class="h-1! hover:h-2! transition-all"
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
          <n-icon
            size="24"
            class="text-gray-400 hover:text-green-500 cursor-pointer transition active:scale-95"
            :component="SkipBack"
          />

          <button
            @click="playerStore.togglePlay()"
            class="w-10 h-10 rounded-full flex items-center justify-center transition hover:scale-105 active:scale-95 shadow-lg bg-green-500 text-white hover:bg-green-400"
          >
            <n-icon size="20" :component="playerStore.isPlaying ? Pause : Play" class="ml-0.5" />
          </button>

          <n-icon
            size="24"
            class="text-gray-400 hover:text-green-500 cursor-pointer transition active:scale-95"
            :component="SkipForward"
          />
        </div>

        <div v-if="playerStore.currentSong" class="hidden sm:block mt-1">
          <span class="text-[10px] font-mono text-gray-400">
            {{ formatTime(playerStore.currentTime) }} / {{ formatTime(playerStore.duration) }}
          </span>
        </div>
      </div>

      <div class="flex items-center justify-end gap-3 w-1/3">
        <n-button quaternary circle size="small">
          <template #icon>
            <n-icon :component="Volume2" class="text-gray-600 dark:text-gray-300" />
          </template>
        </n-button>

        <n-button quaternary circle size="small">
          <template #icon>
            <n-icon :component="ListMusic" class="text-gray-600 dark:text-gray-300" />
          </template>
        </n-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Naive UI 的 Slider 默认颜色通常是绿色 (primary)
  如果你的主题色不是绿色，可以在这里用 Deep Selector 覆盖
  但因为我们就是要绿色，所以这里可以留空，或者做微调
*/
:deep(.n-slider-rail) {
  background-color: rgba(156, 163, 175, 0.2); /* 浅灰底色 */
}
:deep(.n-slider-rail .n-slider-rail__fill) {
  background-color: #22c55e; /* Tailwind green-500 */
}
</style>

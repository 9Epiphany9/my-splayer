<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
import { usePlayerStore } from '@/stores/player'

const playerStore = usePlayerStore()
const scrollRef = ref<HTMLElement | null>(null)

// 核心滚动逻辑
const scrollToCurrentLine = (index: number, smooth = true) => {
  if (!scrollRef.value) return

  const lines = scrollRef.value.querySelectorAll('.lyric-line')
  if (lines[index]) {
    const activeLine = lines[index] as HTMLElement
    const container = scrollRef.value

    // 计算居中位置
    const top = activeLine.offsetTop - container.clientHeight / 2 + activeLine.clientHeight / 2

    container.scrollTo({
      top,
      behavior: smooth ? 'smooth' : 'auto', // 初始化时瞬间跳转，不需要慢悠悠滚过去
    })
  }
}

// 监听索引变化 (播放过程中)
watch(
  () => playerStore.currentLyricIndex,
  (newIndex) => {
    if (newIndex !== -1) {
      scrollToCurrentLine(newIndex, true) // 正常播放时平滑滚动
    }
  },
)

// 🔥 修复重点：组件挂载时，立即跳到当前位置
onMounted(() => {
  // 这里的 setTimeout 是为了等待父组件(抽屉)的动画结束
  // 如果没有动画，nextTick 就够了；但为了保险，给 300ms 延时
  setTimeout(() => {
    if (playerStore.currentLyricIndex !== -1) {
      scrollToCurrentLine(playerStore.currentLyricIndex, true)
    }
  }, 300)
})
</script>

<template>
  <div
    ref="scrollRef"
    class="h-full overflow-y-auto scroll-smooth no-scrollbar text-center px-4 mask-gradient"
  >
    <div class="h-[50vh] w-full"></div>

    <div
      v-for="(line, index) in playerStore.lyricList"
      :key="index"
      class="lyric-line py-4 transition-all duration-300 cursor-pointer rounded-lg hover:bg-white/5"
      :class="[
        index === playerStore.currentLyricIndex
          ? 'text-2xl font-bold text-green-400 scale-105 filter-none opacity-100'
          : 'text-gray-400/60 text-base scale-100 blur-[0.5px] opacity-60 hover:opacity-100',
      ]"
      @click="playerStore.seekTo(line.time)"
    >
      {{ line.text }}
    </div>

    <div class="h-[50vh] w-full"></div>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* 优化遮罩：让上下边缘更柔和 */
.mask-gradient {
  mask-image: linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%);
  -webkit-mask-image: linear-gradient(
    to bottom,
    transparent 0%,
    black 20%,
    black 80%,
    transparent 100%
  );
}
</style>

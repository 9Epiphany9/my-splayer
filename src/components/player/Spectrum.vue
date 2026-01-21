<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { usePlayerStore } from '@/stores/player'

const playerStore = usePlayerStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)
let animationId: number

// 绘制函数
const draw = () => {
  const canvas = canvasRef.value
  const analyser = playerStore.analyser

  if (!canvas || !analyser) {
    // 如果没有分析器，或者组件销毁，停止循环
    animationId = requestAnimationFrame(draw)
    return
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 1. 获取数据
  // bufferLength 通常是 fftSize 的一半
  const bufferLength = analyser.frequencyBinCount
  const dataArray = new Uint8Array(bufferLength)
  analyser.getByteFrequencyData(dataArray) // 把当前音频频率数据填入数组 (0-255)

  // 2. 清空画布
  const width = canvas.width
  const height = canvas.height
  ctx.clearRect(0, 0, width, height)

  // 3. 绘制配置
  const barWidth = (width / bufferLength) * 2.5 // 柱子宽度 (乘以系数是为了稀疏一点)
  let barHeight
  let x = 0

  // 4. 循环绘制每一个柱子
  for (let i = 0; i < bufferLength; i++) {
    barHeight = (dataArray[i] / 255) * height // 归一化高度

    // 动态渐变色 (SPlayer 绿)
    // 越高越亮，底部透明度低
    const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight)
    gradient.addColorStop(0, 'rgba(34, 197, 94, 0.2)') // green-500 low opacity
    gradient.addColorStop(1, 'rgba(34, 197, 94, 1)') // green-500 high opacity

    ctx.fillStyle = gradient

    // 绘制圆角柱子 (简单用 rect 代替，想做圆角需要 roundRect API)
    // 技巧：让柱子底部对齐
    ctx.fillRect(x, height - barHeight, barWidth, barHeight)

    x += barWidth + 1 // 间隔
  }

  // 循环
  animationId = requestAnimationFrame(draw)
}

onMounted(() => {
  draw()
})

onUnmounted(() => {
  cancelAnimationFrame(animationId)
})
</script>

<template>
  <canvas ref="canvasRef" width="600" height="300" class="w-full h-full"></canvas>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { usePlayerStore } from '@/stores/player'

const playerStore = usePlayerStore()
const audioRef = ref<HTMLAudioElement | null>(null)

// 1. 监听当前歌曲变化 -> 换源并播放
watch(
  () => playerStore.currentSong,
  (newSong) => {
    if (newSong && audioRef.value) {
      // 拼接网易云直链
      audioRef.value.src = `https://music.163.com/song/media/outer/url?id=${newSong.id}.mp3`
      audioRef.value.play().catch((e) => {
        console.warn('自动播放失败(浏览器限制):', e)
        playerStore.isPlaying = false // 修正状态
      })
    }
  },
)

// 2. 监听播放状态 -> 控制 audio 标签
watch(
  () => playerStore.isPlaying,
  (playing) => {
    if (!audioRef.value) return
    if (playing) {
      audioRef.value.play()
    } else {
      audioRef.value.pause()
    }
  },
)

watch(
  () => playerStore.seekTime,
  (newTime) => {
    if (newTime !== null && audioRef.value) {
      console.log('执行跳转到时间:', newTime)
      audioRef.value.currentTime = newTime
      playerStore.seekTime = null // 重置
    }
  },
)

// 3. 事件处理
const onTimeUpdate = () => {
  if (audioRef.value) {
    playerStore.onTimeUpdate(audioRef.value.currentTime)
  }
}

const onDurationChange = () => {
  if (audioRef.value) {
    playerStore.onDurationChange(audioRef.value.duration)
  }
}

const onEnded = () => {
  playerStore.isPlaying = false
  // TODO: 这里未来加自动下一首逻辑
}

const onError = () => {
  console.error('歌曲加载失败')
  playerStore.isPlaying = false
}
</script>

<template>
  <audio
    ref="audioRef"
    class="hidden"
    @timeupdate="onTimeUpdate"
    @durationchange="onDurationChange"
    @ended="onEnded"
    @error="onError"
  ></audio>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { usePlayerStore } from '@/stores/player'
import { getSongUrl } from '@/api/song'
import { useMessage } from 'naive-ui'

const playerStore = usePlayerStore()
const audioRef = ref<HTMLAudioElement | null>(null)
const message = useMessage()

// 标记是否正在切换歌曲 (用于防止 isPlaying 监听器冲突)
const isSwitchingSong = ref(false)

// 1. 核心：监听当前歌曲变化
watch(
  () => playerStore.currentSong,
  async (newSong) => {
    if (!newSong || !audioRef.value) return

    try {
      isSwitchingSong.value = true
      // 暂停当前播放，防止上一首还在缓冲
      audioRef.value.pause()

      // A. 调用接口获取真实 URL
      const res = await getSongUrl(newSong.id, 'lossless')

      // 🔒 关键检查：在异步请求回来后，确认用户没有切到下一首
      if (playerStore.currentSong?.id !== newSong.id) {
        console.warn('歌曲已切换，丢弃旧请求')
        return
      }

      if (res.code === 200 && res.data[0]?.url) {
        const songData = res.data[0]
        audioRef.value.src = songData.url

        // B. 尝试播放
        try {
          await audioRef.value.play()
          playerStore.isPlaying = true
        } catch (e: any) {
          // 忽略被中断的错误 (AbortError)
          if (e.name !== 'AbortError') {
            console.warn('自动播放受限或失败:', e)
            playerStore.isPlaying = false
          }
        }
      } else {
        message.error(`无法播放: ${newSong.name} (无音源)`)
        // 自动切下一首，避免卡死
        setTimeout(() => playerStore.nextSong(), 1000)
      }
    } catch (error) {
      console.error('获取播放链接失败:', error)
      playerStore.isPlaying = false
    } finally {
      // 解锁
      isSwitchingSong.value = false
    }
  },
)

// 2. 监听播放状态 (暂停/继续)
watch(
  () => playerStore.isPlaying,
  (playing) => {
    if (!audioRef.value || !audioRef.value.src) return

    // 如果正在切歌加载中，不要干扰 Audio 标签
    if (isSwitchingSong.value) return

    if (playing) {
      // 恢复 AudioContext (解决 Chrome 自动播放策略限制)
      if (playerStore.audioContext?.state === 'suspended') {
        playerStore.audioContext.resume()
      }

      // 避免重复调用 play
      if (audioRef.value.paused) {
        audioRef.value.play().catch((e) => {
          if (e.name !== 'AbortError') console.warn(e)
        })
      }
    } else {
      audioRef.value.pause()
    }
  },
)

// 3. 监听跳转 (Seek)
watch(
  () => playerStore.seekTime,
  (newTime) => {
    if (newTime !== null && audioRef.value) {
      audioRef.value.currentTime = newTime
      playerStore.seekTime = null
    }
  },
)

// 4. 监听音量和静音
watch(
  [() => playerStore.volume, () => playerStore.isMuted],
  ([newVol, newMuted]) => {
    if (audioRef.value) {
      // Store里是0-100，Audio标签要0-1
      const targetVol = newMuted ? 0 : newVol / 100
      audioRef.value.volume = targetVol
    }
  },
  { immediate: true },
)

// 事件处理
const onTimeUpdate = () => {
  if (audioRef.value) playerStore.onTimeUpdate(audioRef.value.currentTime)
}
const onDurationChange = () => {
  if (audioRef.value) playerStore.onDurationChange(audioRef.value.duration)
}
const onEnded = () => {
  // 歌曲结束，逻辑交给 Store 判断 (单曲循环还是下一首)
  playerStore.onSongEnded()
}
const onError = () => {
  if (playerStore.currentSong && !isSwitchingSong.value) {
    console.error('音频加载出错')
    playerStore.isPlaying = false
  }
}

onMounted(() => {
  if (audioRef.value) {
    playerStore.initAudioContext(audioRef.value)
  }
})
</script>

<template>
  <audio
    ref="audioRef"
    class="hidden"
    crossorigin="anonymous"
    @timeupdate="onTimeUpdate"
    @durationchange="onDurationChange"
    @ended="onEnded"
    @error="onError"
  ></audio>
</template>

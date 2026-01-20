<script setup lang="ts">
import { ref, watch } from 'vue'
import { usePlayerStore } from '@/stores/player'
import { getSongUrl } from '@/api/song' // 引入新 API
import { useMessage } from 'naive-ui'

const playerStore = usePlayerStore()
const audioRef = ref<HTMLAudioElement | null>(null)
const message = useMessage()

// 标记是否正在加载音频，防止重复请求
const isSongLoading = ref(false)

// 1. 核心：监听当前歌曲变化 -> 获取真实 URL 并播放
watch(
  () => playerStore.currentSong,
  async (newSong) => {
    if (!newSong || !audioRef.value) return

    try {
      isSongLoading.value = true

      // A. 调用接口获取真实 URL (这一步后端会自动处理 VIP/解灰)
      const res = await getSongUrl(newSong.id, 'lossless')

      if (res.code === 200 && res.data[0]?.url) {
        const songData = res.data[0]

        // 🕵️‍♂️ 侦测：如果是试听片段
        // 网易云返回的 freeTrialInfo 字段表示是试听，或者看 duration
        // 但最简单的判断是：如果后端返回的 time (时长) 远小于歌曲原本的 dt
        // 注意：res.data[0].time 是毫秒
        // const realUrlDuration = songData.time
        // const expectedDuration = newSong.dt

        // 如果 URL 的时长比原本时长短太多 (比如短了 30秒以上)，说明是试听
        // if (
        //   realUrlDuration > 0 &&
        //   expectedDuration > 0 &&
        //   expectedDuration - realUrlDuration > 30000
        // ) {
        //   message.warning('当前账号无权播放完整版本，为您播放 30s 试听')
        // }

        audioRef.value.src = songData.url

        // 这里的 play 需要包在 promise 里处理，防止报错
        try {
          await audioRef.value.play()
          playerStore.isPlaying = true // 确保状态同步
        } catch (e) {
          // 浏览器限制自动播放，或者用户没交互过
          console.warn('自动播放受限:', e)
          playerStore.isPlaying = false
        }
      } else {
        // 获取不到 URL (可能是版权完全被封锁，或者后端解灰失败)
        message.error(`无法播放: ${newSong.name} (无音源)`)
        playerStore.isPlaying = false
      }
    } catch (error) {
      console.error('获取播放链接失败:', error)
      playerStore.isPlaying = false
    } finally {
      isSongLoading.value = false
    }
  },
)

// 2. 监听播放状态 (暂停/继续)
watch(
  () => playerStore.isPlaying,
  (playing) => {
    if (!audioRef.value || !audioRef.value.src) return
    if (playing) {
      audioRef.value.play().catch(() => (playerStore.isPlaying = false))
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

// ... 事件处理保持不变 ...
const onTimeUpdate = () => {
  if (audioRef.value) playerStore.onTimeUpdate(audioRef.value.currentTime)
}
const onDurationChange = () => {
  if (audioRef.value) playerStore.onDurationChange(audioRef.value.duration)
}
const onEnded = () => {
  playerStore.isPlaying = false
  // TODO: 可以在这里调用 nextSong()
}
const onError = () => {
  // 有时候 url 有效但加载超时
  if (playerStore.currentSong && !isSongLoading.value) {
    console.error('音频加载出错')
    playerStore.isPlaying = false
  }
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

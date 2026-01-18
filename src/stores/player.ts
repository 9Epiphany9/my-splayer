import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Song } from '@/types/player'
import { PlayMode } from '@/types/player'

export const usePlayerStore = defineStore('player', () => {
  // State
  // 1. 是否正在播放
  const isPlaying = ref<boolean>(false)

  // 2. 当前正在播放的歌(没有则为 null)
  const currentSong = ref<Song | null>(null)

  // 3. 播放列表
  const playList = ref<Song[]>([])

  // 4. 播放模式
  const playMode = ref<PlayMode>(PlayMode.Sequence)

  const currentTime = ref(0) // 当前播放时间 (秒)
  const duration = ref(0) // 总时长 (秒)
  // Getters

  const currentCover = computed(() => {
    return currentSong.value?.al.picUrl || ''
  })

  // 获取歌手名称
  const currentArtist = computed(() => {
    if (!currentSong.value) return '未知歌手'
    return currentSong.value?.ar.map((artist) => artist.name).join('/')
  })

  // Actions

  // 播放指定歌曲
  function playSong(song: Song) {
    // 切歌,进度归零
    if (currentSong.value?.id !== song.id) {
      currentTime.value = 0
      duration.value = 0
    }
    currentSong.value = song
    isPlaying.value = true
  }

  // 暂停/播放切换
  function togglePlay() {
    isPlaying.value = !isPlaying.value
  }

  // 添加歌曲到列表
  function addToPlaylist(song: Song) {
    const exists = playList.value.find((item) => item.id === song.id)
    if (!exists) {
      playList.value.push(song)
    }
  }

  function onTimeUpdate(time: number) {
    currentTime.value = time
  }

  function onDurationChange(dur: number) {
    duration.value = dur
  }

  return {
    isPlaying,
    currentSong,
    playList,
    playMode,
    currentCover,
    currentArtist,
    playSong,
    togglePlay,
    addToPlaylist,
    currentTime,
    duration,
    onTimeUpdate,
    onDurationChange,
  }
})

import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import type { Song } from '@/types/player'
import { PlayMode } from '@/types/player'
import type { RawSong } from '@/types/player'
import { getSongDetail } from '@/api/song'

// 歌词相关
import { parseLyric } from '@/utils/lrc'
import type { LyricLine } from '@/types/player'
import { getLyric } from '@/api/song'
import { generatePlaylistByPrompt } from '@/api/ai'
import { searchMusic } from '@/api/search'

export const usePlayerStore = defineStore('player', () => {
  // --- State ---
  const isPlaying = ref<boolean>(false)
  const currentSong = ref<Song | null>(null)
  const playList = ref<Song[]>([])

  // 模式、音量、时间
  const playMode = ref<PlayMode>(PlayMode.Sequence)
  const volume = ref(60)
  const isMuted = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)

  // 交互状态
  const isInteracting = ref(false)
  const seekTime = ref<number | null>(null)

  // 歌词
  const lyricList = ref<LyricLine[]>([])
  const currentLyricIndex = ref(-1)
  let lastIndex = 0

  // Audio Context (可视化用)
  const audioContext = shallowRef<AudioContext | null>(null)
  const analyser = shallowRef<AnalyserNode | null>(null)

  // --- Getters ---
  const currentCover = computed(() => currentSong.value?.al.picUrl || '')

  const currentArtist = computed(() => {
    if (!currentSong.value) return '未知歌手'
    return currentSong.value?.ar.map((artist) => artist.name).join('/')
  })

  // --- Actions ---

  // 1. 获取歌词
  async function fetchLyric(id: number) {
    lyricList.value = []
    currentLyricIndex.value = -1
    lastIndex = 0
    try {
      const res = await getLyric(id)
      if (res.lrc && res.lrc.lyric) {
        lyricList.value = parseLyric(res.lrc.lyric)
      }
    } catch (e) {
      console.error('获取歌词失败', e)
      lyricList.value = [{ time: 0, text: '暂无歌词' }]
    }
  }

  // 2. 添加到播放列表
  function addToPlaylist(song: Song) {
    const exists = playList.value.find((item) => item.id === song.id)
    if (!exists) {
      playList.value.push(song)
    }
  }

  // 3. 播放指定歌曲
  async function playSong(song: Song) {
    // 核心修复：播放前必须确保它在列表里，否则切歌逻辑会找不到索引
    addToPlaylist(song)

    currentSong.value = song
    isPlaying.value = true

    // 获取歌词
    if (song.id) {
      fetchLyric(song.id)

      // 获取详情补全图片
      try {
        const res = await getSongDetail(song.id)
        if (res.code === 200 && res.songs.length > 0) {
          const fullSongInfo = res.songs[0] as Song
          currentSong.value = fullSongInfo

          // 更新列表里的旧数据
          const index = playList.value.findIndex((s) => s.id === song.id)
          if (index !== -1) {
            playList.value[index] = fullSongInfo
          }
        }
      } catch (error) {
        console.error('获取歌曲详情失败:', error)
      }
    }
  }

  // 4. 切换播放/暂停
  function togglePlay() {
    isPlaying.value = !isPlaying.value
  }

  // 5. 切换播放模式
  function toggleMode() {
    const modes = [PlayMode.Sequence, PlayMode.Loop, PlayMode.Random]
    // 查找当前模式在数组中的下标
    const index = modes.indexOf(playMode.value)
    // 取下一个模式，取余实现循环
    const nextMode = modes[(index + 1) % modes.length]
    if (nextMode !== undefined) {
      playMode.value = nextMode
    }
  }

  // 6. 获取下一首歌曲的索引 (核心算法)
  function getNextIndex(direction: 'next' | 'prev'): number {
    const len = playList.value.length
    if (len === 0) return -1
    if (len === 1) return 0 // 只有一首，只能播它

    // 找到当前歌曲在列表中的位置
    const currentIndex = playList.value.findIndex((s) => s.id === currentSong.value?.id)

    // 如果没找到当前歌曲(虽然不应该发生)，默认从头开始
    if (currentIndex === -1) return 0

    // 随机模式
    if (playMode.value === PlayMode.Random) {
      let randomIndex = -1
      do {
        randomIndex = Math.floor(Math.random() * len)
      } while (randomIndex === currentIndex && len > 1) // 尽量不随机到当前这首
      return randomIndex
    }

    // 顺序或循环模式
    if (direction === 'next') {
      return (currentIndex + 1) % len
    } else {
      return (currentIndex - 1 + len) % len
    }
  }

  // 7. 切歌
  function nextSong() {
    const index = getNextIndex('next')
    if (index !== -1 && playList.value[index]) {
      playSong(playList.value[index])
    }
  }

  function prevSong() {
    const index = getNextIndex('prev')
    if (index !== -1 && playList.value[index]) {
      playSong(playList.value[index])
    }
  }

  // 8. 自动播放结束时的处理
  function onSongEnded() {
    if (playMode.value === PlayMode.Loop) {
      // 单曲循环：重置时间，触发重播
      currentTime.value = 0
      if (currentSong.value) {
        // 这里只是为了触发 AudioPlayer 的 watch
        const song = currentSong.value
        currentSong.value = null
        setTimeout(() => {
          currentSong.value = song
          isPlaying.value = true
        }, 10)
      }
    } else {
      nextSong()
    }
  }

  // 歌词查找函数 (优化版)
  const findLyricIndex = (time: number): number => {
    if (lyricList.value.length === 0) return -1

    // 先从上次位置往后找
    for (let i = lastIndex; i < lyricList.value.length; i++) {
      const lyric = lyricList.value[i]
      if (lyric && time < lyric.time) {
        return (lastIndex = Math.max(-1, i - 1))
      }
    }
    // 如果往后没找到（用户拖进度条回退），从开头找
    for (let i = 0; i < lastIndex; i++) {
      const lyric = lyricList.value[i]
      if (lyric && time < lyric.time) {
        return (lastIndex = Math.max(-1, i - 1))
      }
    }
    // 时间在最后一行之后
    return (lastIndex = lyricList.value.length - 1)
  }

  // 9. 进度与时间更新
  function onTimeUpdate(time: number) {
    if (!isInteracting.value) {
      currentTime.value = time
    }
    // 计算歌词高亮
    if (lyricList.value.length > 0) {
      currentLyricIndex.value = findLyricIndex(time)
    }
  }

  function onDurationChange(dur: number) {
    duration.value = dur
  }

  function setIsInteracting(interacting: boolean) {
    isInteracting.value = interacting
  }

  function seekTo(time: number) {
    seekTime.value = time
    currentTime.value = time
  }

  // 10. 音量
  function setVolume(val: number) {
    volume.value = Math.max(0, Math.min(100, val))
    if (volume.value > 0) isMuted.value = false
  }

  function toggleMute() {
    isMuted.value = !isMuted.value
  }

  // 11. 初始化 AudioContext
  function initAudioContext(audioEl: HTMLAudioElement) {
    if (audioContext.value) return
    const ContextClass =
      window.AudioContext || (window as unknown as Record<string, unknown>).webkitAudioContext
    const ctx = new ContextClass()
    const ana = ctx.createAnalyser()
    ana.fftSize = 512
    const source = ctx.createMediaElementSource(audioEl)
    source.connect(ana)
    ana.connect(ctx.destination)
    audioContext.value = ctx
    analyser.value = ana
  }

  // 移除单首歌曲
  function removeSong(id: number) {
    const index = playList.value.findIndex((s) => s.id === id)
    if (index !== -1) {
      // 如果删除的是当前正在放的歌，自动切下一首
      if (currentSong.value?.id === id) {
        // 如果列表只剩这一首，直接清空
        if (playList.value.length === 1) {
          clearPlaylist()
          return
        }
        nextSong()
      }
      playList.value.splice(index, 1)
    }
  }

  // 清空列表
  function clearPlaylist() {
    playList.value = []
    currentSong.value = null
    isPlaying.value = false
    currentTime.value = 0
    duration.value = 0
  }

  const normalizeSong = (song: RawSong): Song => {
    return {
      id: song.id,
      name: song.name,
      // 如果有 ar 就用 ar，没有就找 artists，再没有就给个空数组
      ar: song.ar || song.artists || [],
      // 同理，al 或 album
      al: song.al || song.album || { id: 0, name: '未知专辑', picUrl: '' },
      // dt 或 duration
      dt: song.dt || song.duration || 0,
      // 补全其他可能缺少的字段
      url: song.url || '',
      lyrics: '',
    }
  }

  // ✨ AI 歌单生成 Action
  async function createAiPlaylist(prompt: string) {
    // 1. 调用 LLM 获取推荐列表
    const aiSongs = await generatePlaylistByPrompt(prompt)

    if (aiSongs.length === 0) return

    // 2. 并发搜索 (Promise.all) - 这里的含金量在于性能优化
    // 我们不希望 await 一个接一个搜，太慢了
    const searchPromises = aiSongs.map(async (item) => {
      // 搜 "歌名 歌手"，只取第1条
      const res = await searchMusic(`${item.name} ${item.artist}`, 1)
      const songObj = res.result?.songs?.[0]

      if (songObj) {
        // 记得清洗数据格式
        // 这里要把 AI 的推荐理由附带上去，作为扩展字段 (可选)
        const normalized = normalizeSong(songObj)
        // normalized.reason = item.reason; // 如果你想展示推荐理由
        return normalized
      }
      return null
    })

    // 3. 等待所有搜索完成
    const results = await Promise.all(searchPromises)

    // 4. 过滤掉没搜到的 (null)
    const validSongs = results.filter((s): s is Song => s !== null)

    if (validSongs.length > 0) {
      // 5. 直接替换当前播放列表并播放
      playList.value = validSongs
      const firstSong = validSongs[0]
      if (firstSong) {
        playSong(firstSong)
      }
      return validSongs.length
    } else {
      throw new Error('AI 推荐的歌太冷门了，网易云没搜到')
    }
  }

  return {
    isPlaying,
    currentSong,
    playList,
    playMode,
    volume,
    isMuted,
    currentTime,
    duration,
    isInteracting,
    seekTime,
    currentCover,
    currentArtist,
    lyricList,
    currentLyricIndex,
    audioContext,
    analyser,
    playSong,
    togglePlay,
    addToPlaylist,
    onTimeUpdate,
    onDurationChange,
    setIsInteracting,
    seekTo,
    fetchLyric,
    initAudioContext,
    toggleMode,
    nextSong,
    prevSong,
    onSongEnded,
    setVolume,
    toggleMute,
    removeSong,
    clearPlaylist,
    createAiPlaylist,
  }
})

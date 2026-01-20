import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Song } from '@/types/player'
import { PlayMode } from '@/types/player'
import { getSongDetail } from '@/api/song'

//歌词相关
import { parseLyric } from '@/utils/lrc'
import type { LyricLine } from '@/types/player'
import { getLyric } from '@/api/song'

// 歌词
const lyricList = ref<LyricLine[]>([])
const currentLyricIndex = ref(-1) //当前高亮的行号

async function fetchLyric(id: number) {
  lyricList.value = []
  currentLyricIndex.value = -1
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

  const isInteracting = ref(false) // 是否正在拖动进度条

  const seekTime = ref<number | null>(null) // 用户拖动进度条时的目标时间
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
  async function playSong(song: Song) {
    // 1. 先设置基本信息（让UI立刻有反应，避免卡顿）
    // 此时封面可能是空的，没关系，马上会更新
    currentSong.value = song
    isPlaying.value = true

    // 2. 只有当 id 存在时，才去拉取详情
    if (song.id) {
      try {
        fetchLyric(song.id)
        const res = await getSongDetail(song.id)
        if (res.code === 200 && res.songs.length > 0) {
          // 3. 用详情覆盖当前信息 (详情里一定有 al.picUrl)
          const fullSongInfo = res.songs[0] as Song

          // 这里的赋值非常关键：它会补全缺失的 picUrl
          currentSong.value = fullSongInfo

          // 顺便把这首信息完整的歌加入播放列表，替换掉原来那个残缺的
          const index = playList.value.findIndex((s) => s.id === song.id)
          if (index !== -1) {
            playList.value[index] = fullSongInfo
          } else {
            addToPlaylist(fullSongInfo)
          }
        }
      } catch (error) {
        console.error('获取歌曲详情失败:', error)
      }
    }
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
    if (!isInteracting.value) {
      currentTime.value = time
    }
    // ⚡️ 计算当前歌词索引 (同步算法)
    // 逻辑：找到最后一个 time <= currentTime 的歌词
    if (lyricList.value.length > 0) {
      // 优化：从当前索引附近开始找，不用每次都从头遍历（可选，这里先用 findLastIndex 简单实现）
      // 注意：Vue 项目配置可能不支持 findLastIndex，用普通循环最稳
      let index = -1
      for (let i = 0; i < lyricList.value.length; i++) {
        if (time >= lyricList.value[i].time) {
          index = i
        } else {
          // 因为歌词是按时间排序的，一旦当前行时间大于播放时间，后面的都不用看了
          break
        }
      }
      currentLyricIndex.value = index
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

  return {
    isPlaying,
    currentSong,
    playList,
    playMode,
    currentCover,
    currentArtist,
    currentTime,
    duration,
    isInteracting,
    seekTime,
    playSong,
    togglePlay,
    addToPlaylist,
    onTimeUpdate,
    onDurationChange,
    setIsInteracting,
    seekTo,
    lyricList,
    currentLyricIndex,
    fetchLyric,
  }
})

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPlaylistDetail } from '@/api/playlist'
import { getSongDetail } from '@/api/song'
import type { PlaylistDetail, Song, RawSong } from '@/types/player'
import { usePlayerStore } from '@/stores/player'
import { Play, Clock, Calendar, ArrowLeft } from 'lucide-vue-next'
import { useMessage } from 'naive-ui'

const router = useRouter()
// 复用之前的 normalizeSong 逻辑 (建议抽离到 utils/song.ts)
const normalizeSong = (song: RawSong): Song => {
  return {
    id: song.id,
    name: song.name,
    ar: song.ar || song.artists || [],
    al: song.al || song.album || { id: 0, name: '未知专辑', picUrl: '' },
    dt: song.dt || song.duration || 0,
  }
}

const route = useRoute()
const message = useMessage()
const playerStore = usePlayerStore()

const playlist = ref<PlaylistDetail | null>(null)
const songs = ref<Song[]>([]) // 最终展示的歌曲列表
const isLoading = ref(true)

// 格式化时长 (建议抽离到 utils/format.ts)
const formatTime = (ms: number) => {
  const m = Math.floor(ms / 1000 / 60)
  const s = Math.floor((ms / 1000) % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

onMounted(async () => {
  const id = route.params.id as string
  if (!id) return

  try {
    // 1. 获取歌单详情
    const res = await getPlaylistDetail(id)
    playlist.value = res.playlist

    // 2. 处理歌曲数据 (这是最容易踩坑的地方！)
    // 接口返回的 tracks 通常只有前10首或者不全，
    // 最稳妥是用 trackIds 里的所有 ID 去请求 song/detail
    const trackIds = res.playlist.trackIds.map((t) => t.id)

    // ⚠️ 注意：如果歌单有1000首歌，一次请求 url 会过长报错
    // 这里我们先只取前 50 首做演示 (进阶：做分页加载)
    const idsToFetch = trackIds.slice(0, 50).join(',')

    if (idsToFetch) {
      const detailRes = await getSongDetail(idsToFetch)
      if (detailRes.songs) {
        songs.value = detailRes.songs.map(normalizeSong)
      }
    }
  } catch (error) {
    message.error('加载歌单失败')
    console.error(error)
  } finally {
    isLoading.value = false
  }
})

const playAll = () => {
  if (songs.value.length > 0) {
    // 替换当前播放列表
    playerStore.playList = [...songs.value]
    // 播放第一首
    playerStore.playSong(songs.value[0])
  }
}
</script>

<template>
  <div v-if="playlist" class="pb-10 relative">
    <div class="absolute top-6 left-6 z-20">
      <button
        @click="router.back()"
        class="w-10 h-10 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/40 transition border border-white/10"
      >
        <n-icon :component="ArrowLeft" size="20" />
      </button>
    </div>
    <div class="relative w-full h-[300px] flex items-end p-6 overflow-hidden">
      <div
        class="absolute inset-0 bg-cover bg-center blur-2xl opacity-50 dark:opacity-30 scale-110"
        :style="{ backgroundImage: `url(${playlist.coverImgUrl})` }"
      ></div>
      <div
        class="absolute inset-0 bg-gradient-to-t from-gray-50 dark:from-gray-950 to-transparent"
      ></div>

      <div class="relative z-10 flex gap-6 items-end w-full max-w-7xl mx-auto">
        <img
          :src="playlist.coverImgUrl"
          class="w-44 h-44 rounded-xl shadow-2xl border border-white/20"
        />
        <div class="flex-1 text-gray-900 dark:text-white mb-2">
          <div
            class="inline-block px-2 py-1 border border-green-500 text-green-500 text-xs rounded mb-2 font-bold"
          >
            歌单
          </div>
          <h1 class="text-3xl font-bold mb-4">{{ playlist.name }}</h1>
          <div class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <img :src="playlist.creator.avatarUrl" class="w-6 h-6 rounded-full" />
            <span class="hover:underline cursor-pointer">{{ playlist.creator.nickname }}</span>
            <span class="text-gray-400 text-xs">创建</span>
          </div>
          <div class="mt-4 flex gap-3">
            <n-button type="primary" round size="large" @click="playAll">
              <template #icon><n-icon :component="Play" /></template>
              播放全部
            </n-button>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-6 mt-8">
      <n-spin :show="isLoading">
        <div class="flex flex-col gap-1">
          <div
            class="grid grid-cols-[50px_4fr_2fr_1fr] text-gray-400 text-xs px-4 py-2 border-b border-gray-200 dark:border-gray-800 mb-2"
          >
            <span class="text-center">#</span>
            <span>标题</span>
            <span>专辑</span>
            <span class="text-right">时长</span>
          </div>

          <div
            v-for="(song, index) in songs"
            :key="song.id"
            class="grid grid-cols-[50px_4fr_2fr_1fr] items-center px-4 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition cursor-pointer text-sm group"
            @dblclick="(playerStore.playSong(song), playerStore.addToPlaylist(song))"
          >
            <div class="text-center text-gray-400 text-xs font-mono">
              {{ index + 1 }}
            </div>

            <div class="min-w-0 pr-4">
              <div
                class="font-medium truncate text-gray-800 dark:text-gray-200"
                :class="{ 'text-green-500': playerStore.currentSong?.id === song.id }"
              >
                {{ song.name }}
              </div>
              <div class="text-xs text-gray-400 truncate">
                {{ song.ar.map((a) => a.name).join('/') }}
              </div>
            </div>

            <div class="text-gray-400 text-xs truncate">{{ song.al.name }}</div>

            <div class="text-right text-gray-400 text-xs font-mono">
              {{ formatTime(song.dt) }}
            </div>
          </div>
        </div>
      </n-spin>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { searchMusic } from '@/api/search'
import { usePlayerStore } from '@/stores/player'
import type { Song, RawSong } from '@/types/player'
import { Play, Clock } from 'lucide-vue-next'
import { useMessage } from 'naive-ui'
const route = useRoute()
const playerStore = usePlayerStore()
const message = useMessage()

const songs = ref<Song[]>([])
const isLoading = ref(false)
const keywords = ref('')
const doSearch = async (query: string) => {
  if (!query) return
  keywords.value = query
  isLoading.value = true
  songs.value = []

  try {
    const res = await searchMusic(query)
    if (res.result && res.result.songs) {
      // TypeScript 现在知道 song 是 RawSong 类型，不会报错了
      songs.value = res.result.songs.map((song: RawSong) => normalizeSong(song))
    }
  } catch (error) {
    message.error('搜索失败')
  } finally {
    isLoading.value = false
  }
}

// 监听路由参数变化 (比如在搜索页直接搜新词)
watch(
  () => route.query.q,
  (newVal) => {
    if (newVal) doSearch(newVal as string)
  },
)

// 首次进入
onMounted(() => {
  if (route.query.q) {
    doSearch(route.query.q as string)
  }
})

const playSong = (song: Song) => {
  playerStore.playSong(song)
  playerStore.addToPlaylist(song)
}

// 格式化时长
const formatDuration = (ms: number) => {
  const min = Math.floor(ms / 1000 / 60)
  const sec = Math.floor((ms / 1000) % 60)
  return `${min}:${sec.toString().padStart(2, '0')}`
}

// 把搜索接口乱七八糟的字段，强制转成我们标准的 Song 格式
const normalizeSong = (song: RawSong): Song => {
  return {
    id: song.id,
    name: song.name,
    // 优先取 ar，没有取 artists，再没有给空数组
    ar: song.ar || song.artists || [],
    // 优先取 al，没有取 album，再没有给默认对象
    al: song.al || song.album || { id: 0, name: '未知专辑', picUrl: '' },
    // 优先取 dt，没有取 duration
    dt: song.dt || song.duration || 0,
    // 可以在这里处理图片：如果是 album 里的 picId 但没有 url，可以拼接网易云默认图规则（可选）
    url: '', // 搜索列表通常不直接给 url，需要后续获取
  }
}
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 py-6">
    <h1 class="text-2xl font-bold mb-6 dark:text-white">
      搜索结果: <span class="text-green-500">"{{ keywords }}"</span>
    </h1>

    <n-spin :show="isLoading">
      <div class="min-h-[300px]">
        <div
          class="flex items-center text-xs text-gray-400 px-4 py-2 border-b border-gray-200 dark:border-gray-800 mb-2"
        >
          <div class="w-12 text-center">#</div>
          <div class="flex-1">标题</div>
          <div class="w-1/3 hidden md:block">专辑</div>
          <div class="w-20 text-right"><n-icon :component="Clock" /></div>
        </div>

        <div v-if="songs.length > 0" class="space-y-1">
          <div
            v-for="(song, index) in songs"
            :key="song.id"
            class="group flex items-center px-4 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition cursor-pointer text-sm"
            @dblclick="playSong(song)"
          >
            <div class="w-12 text-center text-gray-400 font-mono text-xs flex justify-center">
              <span class="group-hover:hidden">{{ index + 1 }}</span>
              <n-icon
                :component="Play"
                class="hidden group-hover:block text-green-500"
                size="14"
                @click="playSong(song)"
              />
            </div>

            <div class="flex-1 min-w-0 pr-4">
              <div
                class="font-medium text-gray-800 dark:text-gray-200 truncate"
                :class="{ 'text-green-600': playerStore.currentSong?.id === song.id }"
              >
                {{ song.name }}
              </div>
              <div class="text-xs text-gray-400 truncate mt-0.5">
                {{ song.ar?.map((a) => a.name).join(' / ') || '未知歌手' }}
              </div>
            </div>

            <div class="w-1/3 hidden md:block text-gray-500 truncate text-xs">
              {{ song.al?.name || '未知专辑' }}
            </div>

            <div class="w-20 text-right text-gray-400 font-mono text-xs">
              {{ formatDuration(song.dt) }}
            </div>
          </div>
        </div>

        <n-empty v-else-if="!isLoading" description="未找到相关歌曲" class="mt-20" />
      </div>
    </n-spin>
  </div>
</template>

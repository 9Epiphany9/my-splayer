<script setup lang="ts">
import { ref } from 'vue'
import { searchMusic } from '@/api/search'
import type { Song } from '@/types/player'
import { usePlayerStore } from '@/stores/player'
import { Play } from 'lucide-vue-next'

const playerStore = usePlayerStore()

const keywords = ref('')
const songs = ref<Song[]>([]) // 存放搜索结果
const isLoading = ref(false)

// 搜索函数
const handleSearch = async () => {
  if (!keywords.value) return

  try {
    isLoading.value = true
    const res = await searchMusic(keywords.value)

    if (res.result && res.result.songs) {
      // 核心修改：手动映射数据，清洗因为 API 字段不一致导致的问题
      // 使用 any 临时绕过类型检查，因为原生返回的数据结构和我们的 Song 接口对不上
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      songs.value = res.result.songs.map((item: any) => {
        return {
          id: item.id,
          name: item.name,
          // 兼容处理：如果是 search 接口返回 artists，就转给 ar
          ar: item.artists || item.ar || [],
          // 兼容处理：如果是 search 接口返回 album，就转给 al
          al: item.album || item.al || { name: '未知专辑', picUrl: '' },
          // search 接口有时候返回 duration，有时候返回 dt
          dt: item.dt || item.duration || 0,
        }
      })
    } else {
      songs.value = []
    }
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

// 双击播放
const playSong = (song: Song) => {
  playerStore.playSong(song)
  playerStore.addToPlaylist(song) // 顺便加入播放列表
}
</script>

<template>
  <div class="p-8 max-w-5xl mx-auto space-y-6">
    <h1 class="text-3xl font-bold dark:text-white">搜索音乐</h1>

    <div class="flex gap-4">
      <input
        v-model="keywords"
        @keyup.enter="handleSearch"
        type="text"
        placeholder="输入歌手或歌名 (例如: 周杰伦)"
        class="flex-1 px-4 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 dark:text-white transition"
      />
      <button
        @click="handleSearch"
        class="px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl transition disabled:opacity-50"
        :disabled="isLoading"
      >
        {{ isLoading ? '搜索中...' : '搜索' }}
      </button>
    </div>

    <div v-if="songs.length > 0" class="space-y-2">
      <div
        v-for="(song, index) in songs"
        :key="song.id"
        class="group flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
        @dblclick="playSong(song)"
      >
        <div class="flex items-center gap-4">
          <span class="text-gray-400 w-6 text-center">{{ index + 1 }}</span>

          <button
            @click.stop="playSong(song)"
            class="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-green-500 opacity-0 group-hover:opacity-100 transition"
          >
            <Play class="w-4 h-4 fill-current" />
          </button>

          <div>
            <div class="font-medium dark:text-gray-200">{{ song.name }}</div>
            <div class="text-sm text-gray-500 dark:text-gray-400">
              {{ song.ar?.map((a) => a.name).join(' / ') }} - {{ song.al.name }}
            </div>
          </div>
        </div>

        <div class="text-sm text-gray-400">
          {{ (song.dt / 1000 / 60).toFixed(0) }}:{{
            ((song.dt / 1000) % 60).toFixed(0).padStart(2, '0')
          }}
        </div>
      </div>
    </div>

    <div v-else-if="!isLoading && keywords" class="text-center text-gray-500 mt-10">
      这里空空如也，试着搜点什么吧
    </div>
  </div>
</template>

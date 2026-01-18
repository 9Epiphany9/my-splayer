<script setup lang="ts">
import { ref } from 'vue'
import { searchMusic } from '@/api/search'
import type { Song } from '@/types/player'
import { usePlayerStore } from '@/stores/player'
import { useMessage } from 'naive-ui' // 引入消息钩子

const playerStore = usePlayerStore()
const message = useMessage() // 也就是 Element 里的 ElMessage

const keywords = ref('')
const songs = ref<Song[]>([])
const isLoading = ref(false)

// 搜索函数
const handleSearch = async () => {
  if (!keywords.value) {
    message.warning('请输入点什么吧~') // Naive 的警告提示
    return
  }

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

const playSong = (song: Song) => {
  playerStore.playSong(song)
  playerStore.addToPlaylist(song)
  message.success(`开始播放: ${song.name}`)
}
import { Search, Play } from 'lucide-vue-next'
</script>

<template>
  <div class="p-8 max-w-5xl mx-auto space-y-6">
    <h1 class="text-3xl font-bold dark:text-white mb-8">发现音乐</h1>

    <div class="flex gap-4">
      <n-input
        v-model:value="keywords"
        size="large"
        round
        placeholder="搜索 歌手/歌名..."
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <Search class="w-4 h-4 text-gray-400" />
        </template>
      </n-input>

      <n-button type="primary" size="large" circle @click="handleSearch" :loading="isLoading">
        <template #icon>
          <Search class="w-5 h-5" />
        </template>
      </n-button>
    </div>

    <n-spin :show="isLoading">
      <div class="min-h-50">
        <div v-if="songs.length > 0" class="space-y-2">
          <div
            v-for="(song, index) in songs"
            :key="song.id"
            class="group flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
            @dblclick="playSong(song)"
          >
            <div class="flex items-center gap-4">
              <span class="text-gray-400 w-8 text-center">{{ index + 1 }}</span>
              <div>
                <div class="font-medium dark:text-gray-200">{{ song.name }}</div>
                <div class="text-xs text-gray-500">
                  <n-tag size="small" :bordered="false" class="mr-2">
                    {{ song.al.name }}
                  </n-tag>
                  {{ song.ar.map((a) => a.name).join(' / ') }}
                </div>
              </div>
            </div>

            <n-button quaternary circle size="small" type="primary" @click.stop="playSong(song)">
              <Play class="w-5 h-5" />
            </n-button>
          </div>
        </div>

        <n-empty v-else-if="!isLoading" description="暂无数据" class="mt-20">
          <template #extra>
            <span class="text-gray-400">去搜搜 "Taylor Swift" 试试？</span>
          </template>
        </n-empty>
      </div>
    </n-spin>
  </div>
</template>

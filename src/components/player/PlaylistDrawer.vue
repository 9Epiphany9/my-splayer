<script setup lang="ts">
import { usePlayerStore } from '@/stores/player'
import { Trash2, X } from 'lucide-vue-next'
import { computed } from 'vue'

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits(['update:show'])

const playerStore = usePlayerStore()

const close = () => emit('update:show', false)

// 格式化时长 (复用之前的逻辑，建议抽离到 utils)
const formatTime = (ms: number) => {
  const m = Math.floor(ms / 1000 / 60)
  const s = Math.floor((ms / 1000) % 60)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}
</script>

<template>
  <n-drawer
    :show="show"
    @update:show="(val) => emit('update:show', val)"
    width="400"
    placement="right"
    class="bg-white dark:bg-gray-900"
  >
    <n-drawer-content :body-content-style="{ padding: 0 }">
      <template #header>
        <div class="flex justify-between items-center w-full">
          <span class="text-lg font-bold dark:text-white">
            播放列表 <span class="text-xs text-gray-500">({{ playerStore.playList.length }})</span>
          </span>
          <div class="flex gap-4">
            <n-popconfirm @positive-click="playerStore.clearPlaylist()">
              <template #trigger>
                <n-button text size="tiny" class="text-gray-500 hover:text-red-500">
                  <template #icon><n-icon :component="Trash2" /></template>
                  清空
                </n-button>
              </template>
              确定要清空播放列表吗？
            </n-popconfirm>
          </div>
        </div>
      </template>

      <div v-if="playerStore.playList.length > 0" class="flex flex-col h-full overflow-y-auto">
        <div
          v-for="(song, index) in playerStore.playList"
          :key="song.id"
          class="group flex items-center justify-between p-3 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition"
          :class="{ 'bg-green-50 dark:bg-green-900/20': playerStore.currentSong?.id === song.id }"
          @dblclick="playerStore.playSong(song)"
        >
          <div class="flex-1 min-w-0 pr-4">
            <div
              class="font-medium truncate text-sm"
              :class="
                playerStore.currentSong?.id === song.id
                  ? 'text-green-600'
                  : 'text-gray-800 dark:text-gray-200'
              "
            >
              <span v-if="playerStore.currentSong?.id === song.id" class="mr-1 text-green-500"
                >♫</span
              >
              {{ song.name }}
            </div>
            <div class="text-xs text-gray-400 truncate mt-1">
              {{ song.ar.map((a) => a.name).join(' / ') }}
            </div>
          </div>

          <div class="flex items-center gap-3">
            <span class="text-xs text-gray-400 font-mono">{{ formatTime(song.dt) }}</span>
            <n-icon
              :component="X"
              class="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
              @click.stop="playerStore.removeSong(song.id)"
            />
          </div>
        </div>
      </div>

      <div v-else class="h-full flex items-center justify-center text-gray-400 text-sm">
        列表空空如也
      </div>
    </n-drawer-content>
  </n-drawer>
</template>

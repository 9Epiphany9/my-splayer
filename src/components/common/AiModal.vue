<script setup lang="ts">
import { ref } from 'vue'
import { usePlayerStore } from '@/stores/player'
import { Sparkles, MessageSquareQuote, Loader2 } from 'lucide-vue-next'
import { useMessage } from 'naive-ui'

const props = defineProps<{ show: boolean }>()
const emit = defineEmits(['update:show'])

const playerStore = usePlayerStore()
const message = useMessage()

const prompt = ref('')
const isLoading = ref(false)
const loadingText = ref('AI 正在聆听...')

// 预设场景 (快捷指令)
const presets = ['🌧 下雨天的咖啡馆', '💪 健身房燃脂', '💻 凌晨三点的程序员', '🚗 深夜高速兜风']

const handleGenerate = async (text: string) => {
  if (!text) return

  try {
    isLoading.value = true
    prompt.value = text
    loadingText.value = 'AI 正在分析语境...'

    // 模拟一下步骤感 (可选)
    setTimeout(() => (loadingText.value = '正在检索音乐库...'), 1500)

    const count = await playerStore.createAiPlaylist(text)

    message.success(`成功生成包含 ${count} 首歌曲的歌单！`)
    emit('update:show', false) // 关闭弹窗
    prompt.value = '' // 清空
  } catch (error) {
    message.error('生成失败，请稍后再试')
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <n-modal
    :show="show"
    @update:show="(val) => emit('update:show', val)"
    preset="card"
    class="w-[500px] bg-white dark:bg-gray-900"
    :bordered="false"
  >
    <div class="flex flex-col gap-6 p-4">
      <div class="text-center space-y-2">
        <div
          class="w-12 h-12 bg-gradient-to-tr from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-purple-500/30"
        >
          <n-icon :component="Sparkles" color="white" size="24" />
        </div>
        <h2
          class="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600"
        >
          AI 灵感 DJ
        </h2>
        <p class="text-gray-400 text-sm">输入你的心情或场景，为你定制专属歌单</p>
      </div>

      <div class="relative">
        <textarea
          v-model="prompt"
          class="w-full h-32 bg-gray-50 dark:bg-gray-800 rounded-xl p-4 resize-none border border-transparent focus:border-purple-500 focus:bg-white dark:focus:bg-black transition-all outline-none text-gray-700 dark:text-white"
          placeholder="例如：推荐几首适合失恋后在海边听的慢歌..."
          :disabled="isLoading"
          @keydown.enter.prevent="handleGenerate(prompt)"
        ></textarea>

        <button
          @click="handleGenerate(prompt)"
          :disabled="isLoading || !prompt"
          class="absolute bottom-3 right-3 bg-purple-600 hover:bg-purple-500 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition disabled:opacity-50 flex items-center gap-2"
        >
          <n-icon v-if="isLoading" :component="Loader2" class="animate-spin" />
          {{ isLoading ? '生成中' : '生成歌单' }}
        </button>
      </div>

      <div v-if="!isLoading" class="space-y-2">
        <div class="text-xs text-gray-400 font-bold uppercase tracking-wider">试一试</div>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="item in presets"
            :key="item"
            @click="handleGenerate(item)"
            class="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-purple-50 dark:hover:bg-purple-900/30 text-gray-600 dark:text-gray-300 rounded-full text-xs transition border border-transparent hover:border-purple-200"
          >
            {{ item }}
          </button>
        </div>
      </div>

      <div v-else class="text-center py-4 text-purple-500 animate-pulse text-sm font-medium">
        {{ loadingText }}
      </div>
    </div>
  </n-modal>
</template>

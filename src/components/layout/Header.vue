<script setup lang="ts">
import { h, ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { useTheme } from '@/hooks/useTheme'
import { useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'
// 图标库
import { Search, LogOut, User, Settings, Sun, Moon, Github, Sparkles } from 'lucide-vue-next'
import LoginModal from '@/components/common/LoginModal.vue'
const showAiModal = ref(false)
const router = useRouter()
const userStore = useUserStore()
const { isDark, toggleTheme } = useTheme()

const showLoginModal = ref(false)
const searchValue = ref('')
const message = useMessage()
// 下拉菜单配置
const userOptions = [
  { label: '个人主页', key: 'profile', icon: () => h(User, { size: 16 }) },
  { label: '偏好设置', key: 'settings', icon: () => h(Settings, { size: 16 }) },
  { type: 'divider' },
  { label: '退出登录', key: 'logout', icon: () => h(LogOut, { size: 16 }) },
]

const handleUserSelect = (key: string) => {
  if (key === 'logout') userStore.handleLogout()
  if (key === 'profile') message.info('功能开发中...')
}

// 简单的导航菜单
const navLinks = [
  { name: '首页', path: '/' },
  { name: '发现', path: '/explore' },
  { name: '音乐库', path: '/library' },
]

const handleSearch = () => {
  if (!searchValue.value.trim()) return
  router.push({
    name: 'search',
    query: { q: searchValue.value.trim() },
  })
}
</script>

<template>
  <header
    class="h-16 flex items-center justify-between px-6 sticky top-0 z-40 transition-all duration-300 bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50"
  >
    <div class="flex items-center gap-8">
      <div class="flex items-center gap-2 cursor-pointer" @click="router.push('/')">
        <div
          class="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-green-500/20"
        >
          S
        </div>
        <span class="text-lg font-bold tracking-tight dark:text-white hidden sm:block">
          SPlayer
        </span>
      </div>

      <nav class="hidden md:flex items-center gap-1">
        <router-link
          v-for="link in navLinks"
          :key="link.path"
          :to="link.path"
          class="px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
          :class="[
            $route.path === link.path
              ? 'bg-gray-900 text-white dark:bg-white dark:text-black shadow-md'
              : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
          ]"
        >
          {{ link.name }}
        </router-link>
      </nav>
    </div>

    <div class="flex items-center gap-3">
      <div
        class="hidden sm:flex items-center bg-gray-100 dark:bg-gray-800 rounded-full px-3 py-1.5 border border-transparent focus-within:border-green-500/50 focus-within:bg-white dark:focus-within:bg-black transition-all group w-48 focus-within:w-64"
      >
        <n-icon :component="Search" class="text-gray-400 group-focus-within:text-green-500" />

        <input
          v-model="searchValue"
          @keyup.enter="handleSearch"
          type="text"
          placeholder="搜索音乐..."
          class="bg-transparent border-none outline-none text-sm ml-2 w-full text-gray-700 dark:text-gray-200 placeholder-gray-400"
        />
      </div>

      <n-button round secondary type="primary" class="hidden sm:flex" @click="showAiModal = true">
        <template #icon>
          <n-icon :component="Sparkles" />
        </template>
        AI DJ
      </n-button>

      <AiModal v-model:show="showAiModal" />

      <button
        @click="toggleTheme()"
        class="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition text-gray-600 dark:text-gray-300"
      >
        <n-icon :component="isDark ? Moon : Sun" size="18" />
      </button>

      <a
        href="https://github.com/imsyy/SPlayer"
        target="_blank"
        class="w-9 h-9 hidden sm:flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition text-gray-600 dark:text-gray-300"
      >
        <n-icon :component="Github" size="18" />
      </a>

      <div class="h-4 w-[1px] bg-gray-300 dark:bg-gray-700 mx-1"></div>

      <div v-if="userStore.isLoggedIn">
        <n-dropdown :options="userOptions" @select="handleUserSelect" trigger="click">
          <div
            class="flex items-center gap-2 cursor-pointer p-1 pr-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
          >
            <n-avatar
              round
              size="small"
              :src="userStore.profile.avatarUrl"
              class="border border-gray-200 dark:border-gray-600"
            />
            <span class="text-sm font-medium max-w-[80px] truncate dark:text-gray-200">
              {{ userStore.profile.nickname }}
            </span>
          </div>
        </n-dropdown>
      </div>

      <n-button
        v-else
        type="primary"
        round
        @click="showLoginModal = true"
        class="shadow-lg shadow-green-500/20"
      >
        登录
      </n-button>
    </div>

    <LoginModal v-model:show="showLoginModal" />
  </header>
</template>

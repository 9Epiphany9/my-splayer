<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import { useMessage } from 'naive-ui'
import { getLoginKey, createLoginQR, checkLoginStatus, getLoginAccount } from '@/api/login'
import { useUserStore } from '@/stores/user'
import { ScanLine, RotateCw, CheckCircle2, Smartphone } from 'lucide-vue-next'

const props = defineProps<{ show: boolean }>()
const emit = defineEmits(['update:show', 'loginSuccess'])

const message = useMessage()
const userStore = useUserStore()

// UI States
const qrCodeImg = ref('')
const status = ref<'loading' | 'waiting' | 'scanned' | 'success' | 'expired'>('loading')
const statusText = ref('打开网易云音乐 APP 扫码')

let timer: number | null = null
let unikey = ''

const initLogin = async () => {
  clearInterval(timer!)
  status.value = 'loading'
  try {
    const keyRes = await getLoginKey()
    unikey = keyRes.data.unikey
    const qrRes = await createLoginQR(unikey)
    qrCodeImg.value = qrRes.data.qrimg
    status.value = 'waiting'
    statusText.value = '打开网易云音乐 APP 扫码'
    timer = setInterval(checkStatus, 2000)
  } catch (error) {
    message.error('网络连接失败')
  }
}

const checkStatus = async () => {
  if (!props.show) return
  try {
    const res = await checkLoginStatus(unikey)
    const code = res.code
    if (code === 800) {
      status.value = 'expired'
      statusText.value = '二维码已过期'
      clearInterval(timer!)
    } else if (code === 802) {
      status.value = 'scanned'
      statusText.value = '扫描成功，请在手机确认'
    } else if (code === 803) {
      // 在 checkStatus 函数里，code === 803 时：
      status.value = 'success'
      statusText.value = '登录成功！正在跳转...'
      clearInterval(timer!)

      // 🔥 新增：保存 Cookie 到本地
      // res.cookie 是后端返回的原始 cookie 字符串
      localStorage.setItem('user_cookie', res.cookie)

      await fetchUserProfile()
    }
  } catch (e) {
    console.error(e)
  }
}

const fetchUserProfile = async () => {
  const res = await getLoginAccount()
  if (res.profile) {
    userStore.setProfile(res.profile)
    message.success(`欢迎回来，${res.profile.nickname}`)
    emit('update:show', false)
    emit('loginSuccess')
  }
}

watch(
  () => props.show,
  (val) => {
    if (val) initLogin()
    else clearInterval(timer!)
  },
)

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <n-modal
    :show="show"
    @update:show="(val) => emit('update:show', val)"
    :mask-closable="true"
    transform-origin="center"
  >
    <div
      class="w-[380px] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800 relative"
    >
      <div class="h-2 bg-gradient-to-r from-green-400 to-emerald-600 w-full"></div>

      <div class="p-8 flex flex-col items-center">
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white mb-2">登录</h2>
        <p class="text-gray-400 text-sm mb-8 flex items-center gap-1">
          <n-icon :component="Smartphone" /> {{ statusText }}
        </p>

        <div class="relative w-48 h-48 group">
          <n-skeleton
            v-if="status === 'loading'"
            height="100%"
            width="100%"
            :sharp="false"
            class="rounded-xl"
          />

          <img
            v-else
            :src="qrCodeImg"
            class="w-full h-full rounded-xl shadow-inner border border-gray-100 dark:border-gray-800 transition-all duration-300"
            :class="{ 'blur-sm opacity-50': status === 'expired' || status === 'scanned' }"
          />

          <div
            v-if="status === 'expired'"
            class="absolute inset-0 flex flex-col items-center justify-center z-10 cursor-pointer"
            @click="initLogin"
          >
            <div
              class="bg-black/80 text-white p-3 rounded-full shadow-lg hover:scale-110 transition hover:bg-green-500"
            >
              <n-icon :component="RotateCw" size="24" />
            </div>
            <span class="text-xs font-bold text-gray-600 dark:text-gray-300 mt-2">点击刷新</span>
          </div>

          <div
            v-if="status === 'scanned'"
            class="absolute inset-0 flex flex-col items-center justify-center z-10"
          >
            <n-icon :component="CheckCircle2" size="48" class="text-green-500 drop-shadow-lg" />
            <span class="text-sm font-bold text-green-600 mt-2">已扫码</span>
          </div>
        </div>

        <div class="mt-8 flex gap-4 text-xs text-gray-400">
          <span class="hover:text-green-500 cursor-pointer transition">使用条款</span>
          <span class="w-[1px] bg-gray-200 dark:bg-gray-700"></span>
          <span class="hover:text-green-500 cursor-pointer transition">隐私政策</span>
        </div>
      </div>
    </div>
  </n-modal>
</template>

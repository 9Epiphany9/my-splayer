import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UserProfile } from '@/types/user'
import { getLoginAccount, logout as apiLogout } from '@/api/login'
import { useMessage } from 'naive-ui'

export const useUserStore = defineStore('user', () => {
  // 尝试从本地读取用户信息
  const profile = ref<UserProfile>(JSON.parse(localStorage.getItem('user_profile') || '{}'))
  const isLoggedIn = ref<boolean>(!!localStorage.getItem('user_profile'))

  // 登录成功后调用
  function setProfile(data: UserProfile) {
    profile.value = data
    isLoggedIn.value = true
    localStorage.setItem('user_profile', JSON.stringify(data))
  }

  // 检查登录状态(初始化时调用)
  async function checkLoginStatus() {
    try {
      const res = await getLoginAccount()
      if (res.profile) {
        setProfile(res.profile)
      } else {
        // cookie 失效
        handleLogout(false)
      }
    } catch (error) {
      console.error('检查登录状态失败:', error)
      handleLogout(false)
    }
  }

  async function handleLogout(callApi = true) {
    if (callApi) await apiLogout()
    profile.value = {} as UserProfile
    isLoggedIn.value = false
    localStorage.removeItem('user_profile')
    localStorage.removeItem('user_cookie')
  }

  return {
    profile,
    isLoggedIn,
    setProfile,
    checkLoginStatus,
    handleLogout,
  }
})

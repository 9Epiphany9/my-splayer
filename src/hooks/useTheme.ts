import { ref, watchEffect } from 'vue'

const isDark = ref(true) // 默认用暗色模式，符合音乐App调性

export function useTheme() {
  // 切换函数
  const toggleTheme = () => {
    isDark.value = !isDark.value
  }

  // 监听 isDark 的变化，动态修改 html 标签的 class
  // watchEffect 会自动运行一次，并在依赖变化时再次运行
  watchEffect(() => {
    const html = document.documentElement
    if (isDark.value) {
      html.classList.add('dark')
      html.setAttribute('data-theme', 'dark')
    } else {
      html.classList.remove('dark')
      html.setAttribute('data-theme', 'light')
    }
  })

  return {
    isDark,
    toggleTheme,
  }
}

<script setup lang="ts">
import { computed } from 'vue'
import BasicLayout from '@/layout/BasicLayout.vue'
import { useTheme } from '@/hooks/useTheme'
import { darkTheme, zhCN, dateZhCN } from 'naive-ui' // 引入主题和中文包

const { isDark } = useTheme()

//Naive UI 亮色模式传 null 即可，暗色传 darkTheme
const theme = computed(() => (isDark.value ? darkTheme : null))
</script>

<template>
  <n-config-provider :theme="theme" :locale="zhCN" :date-locale="dateZhCN">
    <n-message-provider>
      <BasicLayout />
    </n-message-provider>
  </n-config-provider>
</template>

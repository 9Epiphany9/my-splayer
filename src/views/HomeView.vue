<script setup lang="ts">
// 这里以后会写逻辑
</script>

<template>
  <div class="p-6 md:p-8 space-y-6">
    <header class="mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">发现音乐</h1>
      <p class="text-gray-400">最新、最热的音乐都在这里</p>
    </header>

    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
      <div
        v-for="i in 20"
        :key="i"
        class="group relative aspect-square bg-gray-800 rounded-xl overflow-hidden cursor-pointer hover:shadow-lg hover:shadow-green-500/20 transition duration-300"
      >
        <div
          class="w-full h-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center group-hover:scale-110 transition duration-500"
        >
          <span class="text-gray-500 font-medium">歌单 {{ i }}</span>
        </div>

        <div
          class="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
        >
          <div
            class="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center shadow-lg"
          >
            <span class="text-white ml-1">▶</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

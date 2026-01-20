<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getBanner, getPersonalized } from '@/api/home'
import { Play } from 'lucide-vue-next'
import { useMessage } from 'naive-ui'
import type { BannerItem, PlaylistItem } from '@/types/player'

const router = useRouter()
const message = useMessage()

const banners = ref<BannerItem[]>([])
const playlists = ref<PlaylistItem[]>([])
const isLoading = ref(true)
const currentBannerIndex = ref(0) // 记录当前轮播索引，用于背景联动

onMounted(async () => {
  try {
    const [bannerRes, playlistRes] = await Promise.all([getBanner(), getPersonalized(12)])

    if (bannerRes.code === 200 && bannerRes.banners) {
      banners.value = bannerRes.banners
    }
    if (playlistRes.code === 200) {
      playlists.value = playlistRes.result
    }
  } catch (error) {
    message.error('数据加载失败' + error)
  } finally {
    isLoading.value = false
  }
})

// 计算当前背景图（用于毛玻璃特效）
const currentBannerBg = computed(() => {
  if (banners.value.length === 0) return ''
  const item = banners.value[currentBannerIndex.value] as BannerItem
  return item.imageUrl || item.pic || ''
})

const handlePlaylistClick = (id: number) => {
  router.push({ name: 'playlist', params: { id } })
}
</script>

<template>
  <div class="space-y-12 pb-20 relative">
    <div v-if="isLoading" class="space-y-8 px-4 max-w-7xl mx-auto">
      <n-skeleton height="300px" class="rounded-2xl w-full" />
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
        <n-skeleton v-for="i in 12" :key="i" height="180px" class="rounded-xl" />
      </div>
    </div>

    <div v-else class="animate-fade-in">
      <section class="relative w-full h-[320px] sm:h-[380px] lg:h-[420px] mb-12 group">
        <div class="absolute inset-0 overflow-hidden z-0 pointer-events-none">
          <div
            class="absolute inset-0 bg-cover bg-center blur-[60px] opacity-40 dark:opacity-30 transition-all duration-700 ease-in-out scale-110"
            :style="{ backgroundImage: `url(${currentBannerBg})` }"
          ></div>
          <div
            class="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-gray-50 dark:from-gray-950 to-transparent"
          ></div>
          <div class="absolute inset-0 bg-white/10 dark:bg-black/10"></div>
        </div>

        <div class="max-w-7xl mx-auto h-full pt-6 relative z-10">
          <n-carousel
            effect="card"
            prev-slide-style="transform: translateX(-65%) scale(0.85); opacity: 0.6; filter: brightness(0.8);"
            next-slide-style="transform: translateX(65%) scale(0.85); opacity: 0.6; filter: brightness(0.8);"
            :show-dots="true"
            draggable
            touchable
            class="h-full py-4"
            :on-update:current-index="(idx) => (currentBannerIndex = idx)"
          >
            <div
              v-for="item in banners"
              :key="item.targetId"
              class="carousel-card w-full h-full rounded-2xl overflow-hidden cursor-pointer shadow-2xl transition-all duration-500 relative"
            >
              <img
                :src="item.imageUrl || item.pic"
                class="w-full h-full object-cover select-none"
                loading="lazy"
              />

              <div
                class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90"
              ></div>

              <div
                class="absolute top-4 right-4 px-3 py-1 text-[10px] uppercase tracking-wider text-white rounded-full font-bold shadow-sm backdrop-blur-md border border-white/20"
                :style="{ backgroundColor: item.titleColor === 'red' ? '#ef4444' : '#3b82f6' }"
              >
                {{ item.typeTitle }}
              </div>
            </div>

            <template #dots="{ total, currentIndex, to }">
              <div class="absolute bottom-0 left-1/2 -translate-x-1/2 flex gap-2">
                <div
                  v-for="i in total"
                  :key="i"
                  @click="to(i - 1)"
                  class="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                  :class="[
                    currentIndex === i - 1
                      ? 'w-6 bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]'
                      : 'w-1.5 bg-gray-300/50 hover:bg-white/80',
                  ]"
                ></div>
              </div>
            </template>
          </n-carousel>
        </div>
      </section>

      <section class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="flex items-end justify-between mb-6">
          <h2 class="text-2xl font-bold dark:text-white tracking-tight">推荐歌单</h2>
          <span
            class="text-xs font-medium text-gray-400 hover:text-green-500 cursor-pointer transition"
          >
            查看更多
          </span>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-x-6 gap-y-8">
          <div
            v-for="list in playlists"
            :key="list.id"
            @click="handlePlaylistClick(list.id)"
            class="group w-full cursor-pointer"
          >
            <div
              class="relative w-full aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 shadow-sm group-hover:shadow-xl group-hover:shadow-green-500/10 transition-all duration-300 group-hover:-translate-y-1"
            >
              <img
                :src="list.picUrl"
                class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />

              <div
                class="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-sm text-[10px] text-white font-medium flex items-center border border-white/10"
              >
                ▶ {{ (list.playCount / 10000).toFixed(0) }}万
              </div>

              <div
                class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300 bg-black/10"
              >
                <div
                  class="w-12 h-12 bg-white/95 rounded-full flex items-center justify-center text-green-500 shadow-lg scale-90 group-hover:scale-100 transition-transform duration-300"
                >
                  <Play class="fill-current w-5 h-5 ml-1" />
                </div>
              </div>
            </div>

            <h3
              class="mt-3 text-sm font-medium text-gray-700 dark:text-gray-200 line-clamp-2 leading-relaxed group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors"
            >
              {{ list.name }}
            </h3>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* 🎨 Carousel 高级感微调
  这里的宽度决定了卡片的“胖瘦”，越宽越显大气
*/

:deep(.n-carousel .n-carousel__slide) {
  width: 85% !important; /* 手机端：几乎占满，露出一点点边 */
  height: 90% !important; /* 留出上下空间给阴影 */
  display: flex;
  justify-content: center;
  align-items: center;
  transform-style: preserve-3d; /* 开启 3D 使得层级更自然 */
}

/* 平板端 */
@media (min-width: 640px) {
  :deep(.n-carousel .n-carousel__slide) {
    width: 70% !important;
  }
}

/* PC 端：黄金比例 */
@media (min-width: 1024px) {
  :deep(.n-carousel .n-carousel__slide) {
    width: 60% !important;
  }
}

/* 修复 Naive UI 指示点位置 */
:deep(.n-carousel .n-carousel__dots) {
  bottom: 0px;
}

.animate-fade-in {
  animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
    scale: 0.98;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    scale: 1;
  }
}
</style>

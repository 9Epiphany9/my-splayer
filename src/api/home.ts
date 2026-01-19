/* eslint-disable @typescript-eslint/no-explicit-any */
import request from '@/utils/request'

import type { BannerItem, PlaylistItem } from '@/types/player'
// 定义接口返回的包装结构
interface BannerResult {
  banners: BannerItem[]
  code: number
}

interface PersonalizedResult {
  result: PlaylistItem[]
  code: number
}
// 轮播图
export async function getBanner() {
  return request.get<any, BannerResult>('/banner?type=2')
}

// 推荐歌单接口
export async function getPersonalized(limit: number = 10) {
  return request.get<any, PersonalizedResult>('/personalized', {
    params: { limit },
  })
}

// 新歌速递
export async function getNewSongs(limit: number = 10) {
  return request.get('/personalized/newsong', {
    params: { limit },
  })
}

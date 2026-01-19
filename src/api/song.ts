import http from '@/utils/request'
import type { Song } from '@/types/player'

// 定义详情接口返回结构
interface SongDetailResult {
  songs: Song[]
  code: number
}

/**
 * 获取歌曲详情 (支持多个id，用逗号隔开)
 * /song/detail?ids=347230
 */
export async function getSongDetail(ids: number | string) {
  return http.get<any, SongDetailResult>('/song/detail', {
    params: { ids },
  })
}

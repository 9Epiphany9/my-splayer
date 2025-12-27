import request from '@/utils/request'
import type { Song } from '@/types/player'

// 定义网易云搜索接口返回的类型
interface SearchResult {
  result: {
    songs: Song[]
    songCount: number
  }
  code: number
}

/**搜索歌曲
 * @param keywords 关键词
 * @param limit 返回数量
 */
export async function searchMusic(keywords: string, limit: number = 30) {
  return request.get<string | number, SearchResult>('/search', {
    params: {
      keywords,
      limit,
    },
  })
}

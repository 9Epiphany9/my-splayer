/* eslint-disable @typescript-eslint/no-explicit-any */
import http from '@/utils/request'
import type { Song } from '@/types/player'

// 定义详情接口返回结构
interface SongDetailResult {
  songs: Song[]
  code: number
}
// 定义播放地址接口结构
interface SongUrlResult {
  data: {
    id: number
    url: string // 真实的 mp3/flac 链接
    time: number
    type: string
    level: string
  }[]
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
/**
 * 获取音乐播放链接 (支持解灰/VIP)
 * level: standard, higher, exhigh, lossless, hires
 */
export async function getSongUrl(id: number, level: string = 'exhigh') {
  // 1. 尝试从 localStorage 拿 cookie (我们在 UserStore 里存过 profile，但 cookie 通常存在浏览器 cookie 里)
  // 既然我们之前的登录逻辑让后端 Set-Cookie 了，浏览器应该会有。
  // 但为了保险，我们可以让 Store 把 cookie 字符串也存一下，或者利用 document.cookie

  // 这里我们用一个更简单的技巧：
  // 网易云 API 支持在 query 参数里传 cookie。
  // 我们修改一下 userStore，让它登录时把 cookie 字符串也存到 localStorage。

  const cookie = localStorage.getItem('user_cookie') || ''

  return http.get<any, SongUrlResult>('/song/url/v1', {
    params: {
      id,
      level,
      cookie: encodeURIComponent(cookie),
    },
  })
}

export async function getLyric(id: number) {
  return http.get<any, { lrc: { lyric: string }; code: number }>('/lyric', { params: { id } })
}

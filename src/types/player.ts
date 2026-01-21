// 歌手
export interface Artist {
  name: string
  id: number
}

// 专辑
export interface Album {
  id: number
  name: string
  picUrl: string
}

// 歌曲
export interface Song {
  id: number
  name: string
  ar: Artist[]
  al: Album
  dt: number // 歌曲时长，单位毫秒
  url?: string // 歌曲播放地址
  lyrics?: string // 歌词
}

// 播放列表项
export enum PlayMode {
  Sequence = 'sequence', // 列表循环 (默认)
  Loop = 'loop', // 单曲循环
  Random = 'random', // 随机播放
}

export interface RawSong {
  id: number
  name: string
  // 歌手：搜索接口返回 artists，详情接口返回 ar
  ar?: Artist[]
  artists?: Artist[]
  // 专辑：搜索接口返回 album，详情接口返回 al
  al?: Album
  album?: Album
  // 时长：搜索接口返回 duration，详情接口返回 dt
  dt?: number
  duration?: number
  // 其他可能存在的字段
  picUrl?: string // 有些老接口直接放在根目录
  url?: string
}

// 轮播图数据结构
export interface BannerItem {
  targetId: number
  imageUrl: string // PC 接口
  pic: string // Mobile 接口
  titleColor: string
  typeTitle: string
  url: string | null
}

// 推荐歌单数据结构
export interface PlaylistItem {
  id: number
  name: string
  picUrl: string
  playCount: number
  trackCount: number
}

// 歌单详情结构
export interface PlaylistDetail {
  id: number
  name: string
  coverImgUrl: string
  description: string
  tags: string[]
  trackIds: { id: number }[] // 关键：只有ID列表
  tracks: RawSong[] // 这里的 tracks 可能不全，主要用 trackIds
  creator: {
    nickname: string
    avatarUrl: string
  }
}

// 解析后的单行歌词结构
export interface LyricLine {
  time: number // 时间戳 (秒)
  text: string // 歌词内容
}

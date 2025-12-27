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
  Sequence = 'sequence', // 顺序播放
  Loop = 'loop', // 单曲循环
  Random = 'random', // 随机播放
}

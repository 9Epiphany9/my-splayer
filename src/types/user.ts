export interface UserProfile {
  userId: number
  nickname: string
  avatarUrl: string
  backgroundUrl: string
  signature?: string
  vipType?: number // 11:vip
  level?: number
}

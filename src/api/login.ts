import http from '@/utils/request'
import type { UserProfile } from '@/types/user'

// 1. 获取二维码 Key (用于生成二维码)
export async function getLoginKey() {
  return http.get<any, { data: { unikey: string }; code: number }>('/login/qr/key', {
    params: { timestamp: Date.now() }, // 加时间戳防止缓存
  })
}

// 2. 根据 Key 生成二维码图片 (Base64)
export async function createLoginQR(key: string) {
  return http.get<any, { data: { qrimg: string; qrurl: string }; code: number }>(
    '/login/qr/create',
    {
      params: {
        key,
        qrimg: true, // 请求 base64 图片数据
        timestamp: Date.now(),
      },
    },
  )
}

// 3. 轮询二维码状态
// 800: 二维码过期, 801: 等待扫码, 802: 待确认, 803: 授权登录成功
export async function checkLoginStatus(key: string) {
  return http.get<any, { code: number; message: string; cookie: string }>('/login/qr/check', {
    params: {
      key,
      timestamp: Date.now(),
    },
  })
}

// 4. 获取当前登录账号信息 (用来拿 UID)
export async function getLoginAccount() {
  return http.get<any, { profile: UserProfile; code: number }>('/user/account')
  // 注意：有些旧接口是 /login/status，但 /user/account 信息更全
}

// 5. 退出登录
export async function logout() {
  return http.get('/logout')
}

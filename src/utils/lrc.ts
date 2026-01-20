import type { LyricLine } from '@/types/player'

/**
 * 解析 LRC 歌词字符串，返回时间戳和歌词内容的数组
 * @param lrcStr LRC 格式的歌词字符串
 * @returns 解析后的歌词数组
 */
export function parseLyric(lrcString: string): LyricLine[] {
  const lines = lrcString.split('\n')
  const lyrics: LyricLine[] = []
  // 正则说明：
  // \[ 匹配左括号
  // (\d{2}) 匹配2位分钟数，捕获组1
  // : 匹配冒号
  // (\d{2}) 匹配2位秒数，捕获组2
  // \. 匹配点
  // (\d{2,3}) 匹配2到3位毫秒数，捕获组3
  // \] 匹配右括号
  const timeReg = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/g
  for (const line of lines) {
    const match = timeReg.exec(line)
    if (match) {
      // 分钟 * 60 + 秒 + 毫秒/1000
      const minute = parseInt(match[1] as string)
      const second = parseInt(match[2] as string)
      const millisecond = parseInt(match[3] as string)

      // 注意：有的毫秒是2位(10ms)，有的是3位(1ms)，统一转成秒
      // 这里的逻辑可以简化：match[3]如果是2位，通常代表xx0ms；如果是3位则是xxxms
      // 为了简单，直接 parseFloat 整个时间字符串可能更稳，但这里手动算更可控
      const time = minute * 60 + second + millisecond / (match[3]?.length === 2 ? 100 : 1000)

      const text = line.replace(timeReg, '').trim() // 去掉时间标签，拿到文本

      if (text) {
        // 过滤掉空行
        lyrics.push({ time, text })
      }
    }
  }
  return lyrics
}

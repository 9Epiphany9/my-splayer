import axios from 'axios'

// ⚠️ 实际项目中，API Key 应该走后端代理，前端直接写死是不安全的。
// 但作为演示项目，你可以存在 localStorage 或者 .env 环境变量里。
const API_URL = 'https://api.deepseek.com/chat/completions'
const API_KEY = 'sk-c346e883f5e34fc698dbcc261689e00a' // 替换你的 Key，或者从 localStorage 读取

export interface RecommendedSong {
  name: string
  artist: string
  reason: string // 推荐理由
}

export async function generatePlaylistByPrompt(userPrompt: string): Promise<RecommendedSong[]> {
  // 🔥 核心 Prompt：强制 JSON 输出，防止 AI 说废话
  const systemPrompt = `
    你是一个精通各类流派的资深音乐 DJ。
    用户的输入可能是一个场景、一种心情、或者一段模糊的描述。
    请根据用户输入，推荐 5 首最契合的歌曲。

    【重要规则】
    1. 只返回纯 JSON 数组，不要包含 Markdown 格式（如 \`\`\`json），不要有任何开场白或结束语。
    2. JSON 格式必须严格如下：
    [
      { "name": "歌名", "artist": "歌手名", "reason": "简短的推荐理由(10字以内)" }
    ]
    3. 歌曲必须是真实存在的，尽量选择知名度较高的版本以便搜索。
    4. 如果用户输入包含非法或恶意内容，返回空数组 []。
  `

  try {
    const res = await axios.post(
      API_URL,
      {
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7, // 稍微有点创造性
        max_tokens: 1000,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
      },
    )

    const content = res.data.choices[0].message.content

    // 数据清洗：有时候 AI 还是会带上 Markdown 符号，去掉它
    const cleanJson = content.replace(/```json|```/g, '').trim()

    return JSON.parse(cleanJson)
  } catch (error) {
    console.error('AI 生成失败:', error)
    throw new Error('AI 也就是个草台班子，罢工了')
  }
}

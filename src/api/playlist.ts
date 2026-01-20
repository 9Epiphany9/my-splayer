import http from '@/utils/request'
import type { PlaylistDetail } from '@/types/player'

export async function getPlaylistDetail(id: string | number) {
  return http.get<any, { playlist: PlaylistDetail; code: number }>('playlist/detail', {
    params: { id },
  })
}

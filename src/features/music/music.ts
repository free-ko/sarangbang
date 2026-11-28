import { callRpc } from "@/shared/supabase/rpc";
import type { CinemaState } from "@/features/cinema/cinema";

/** 카페 음악 상태. 영화관과 같은 모양에 곡 이름(title)이 더 있어요 */
export type MusicState = CinemaState & { title: string | null };
export type MusicResponse = MusicState & { server_now: number };
export type MusicAction = "play_new" | "pause" | "resume" | "restart" | "seek";

export const EMPTY_MUSIC: MusicState = { video_id: null, title: null, started_at: null, paused_at: null };

export const getMusic = () => callRpc<MusicResponse>("get_music");
export const setMusic = (action: MusicAction, opts: { videoId?: string; title?: string; sec?: number } = {}) =>
  callRpc<MusicResponse>("set_music", { p_action: action, p_video_id: opts.videoId ?? null, p_title: opts.title ?? null, p_sec: opts.sec ?? null });

import { callRpc } from "@/shared/supabase";
import type { ICinemaState } from "@/features/cinema";

/** 카페 음악 상태. 영화관과 같은 모양에 곡 이름(title)이 더 있어요 */
export type TMusicState = ICinemaState & { title: string | null };
export type TMusicResponse = TMusicState & { server_now: number };
export type TMusicAction = "play_new" | "pause" | "resume" | "restart" | "seek";

export const EMPTY_MUSIC: TMusicState = { video_id: null, title: null, started_at: null, paused_at: null };

export const getMusic = () => callRpc<TMusicResponse>("get_music");
export const setMusic = (action: TMusicAction, opts: { videoId?: string; title?: string; sec?: number } = {}) =>
  callRpc<TMusicResponse>("set_music", { p_action: action, p_video_id: opts.videoId ?? null, p_title: opts.title ?? null, p_sec: opts.sec ?? null });

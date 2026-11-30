import { callRpc } from "@/shared/supabase";
import type { ICinemaState } from "@/features/cinema";

export type TMusicState = ICinemaState & { title: string | null };
export type TMusicResponse = TMusicState & { server_now: number };
export type TMusicAction = "play_new" | "pause" | "resume" | "restart" | "seek";

export interface ISetMusicOptions {
  videoId?: string;
  title?: string;
  seconds?: number;
}

export const EMPTY_MUSIC: TMusicState = { video_id: null, title: null, started_at: null, paused_at: null };

export const getMusic = (isGuest = false) => callRpc<TMusicResponse>(isGuest ? "guest_music" : "get_music");
export const setMusic = (action: TMusicAction, options: ISetMusicOptions = {}) =>
  callRpc<TMusicResponse>("set_music", { p_action: action, p_video_id: options.videoId ?? null, p_title: options.title ?? null, p_sec: options.seconds ?? null });

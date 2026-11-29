import { callRpc, RpcError } from "@/shared/supabase";

/** 영화관 상태. 시각은 모두 서버 시각(ms)이에요 (D-22) */
export interface ICinemaState { video_id: string | null; started_at: number | null; paused_at: number | null }
export type TCinemaResponse = ICinemaState & { server_now: number };
export type TCinemaAction = "play_new" | "pause" | "resume" | "restart" | "seek";

export const getCinema = () => callRpc<TCinemaResponse>("get_cinema");
export const setCinema = (action: TCinemaAction, videoId?: string) =>
  callRpc<TCinemaResponse>("set_cinema", { p_action: action, p_video_id: videoId ?? null });
/** 재생 위치를 sec초로 옮겨요. 모두의 화면이 같이 움직여요 */
export const seekCinema = (sec: number) => callRpc<TCinemaResponse>("seek_cinema", { p_sec: sec });
export const adminStopCinema = () => callRpc<TCinemaResponse>("admin_stop_cinema");

/** 링크에서 영상 ID 11자리를 뽑아요 (R-36) */
export const youtubeId = (url: string) =>
  url.trim().match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;

/** 재생 위치(초). offset = 서버 시각 - 내 시각 */
export function cinemaSec(c: ICinemaState, offset: number) {
  if (!c.video_id || c.started_at === null) return 0;
  const end = c.paused_at ?? Date.now() + offset;
  return Math.max(0, (end - c.started_at) / 1000);
}

export const mmss = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t) % 60).padStart(2, "0")}`;

export const REACTIONS = ["♥ 설레요", "ㅋㅋㅋ", "ㅠㅠ 감동", "와…"];

export function cinemaError(e: unknown) {
  if (e instanceof RpcError) {
    if (e.code === "bad_video") return "유튜브 영상 링크가 아니에요. youtube.com/watch?v=… 이나 youtu.be/… 링크를 붙여 넣어 주세요.";
    if (e.code === "too_soon") return "방금 영상이 바뀌었어요. 10초 뒤에 다시 바꿔 주세요.";
    if (e.code === "no_video") return "지금은 상영 중인 영상이 없어요.";
    if (e.code === "not_signed_in") return "로그인이 풀렸어요. 새로고침하거나 다시 로그인해 주세요.";
  }
  return "잠시 뒤에 다시 시도해 주세요.";
}

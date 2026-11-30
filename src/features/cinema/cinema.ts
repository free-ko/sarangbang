import { callRpc, RpcError } from "@/shared/supabase";

// [정책]: started_at과 paused_at은 내 시각이 아니라 서버 시각(ms)이에요. (D-22)
export interface ICinemaState { video_id: string | null; started_at: number | null; paused_at: number | null }
export type TCinemaResponse = ICinemaState & { server_now: number };
export type TCinemaAction = "play_new" | "pause" | "resume" | "restart" | "seek";

export const getCinema = (isGuest = false) => callRpc<TCinemaResponse>(isGuest ? "guest_cinema" : "get_cinema");
export const setCinema = (action: TCinemaAction, videoId?: string) =>
  callRpc<TCinemaResponse>("set_cinema", { p_action: action, p_video_id: videoId ?? null });
export const seekCinema = (seconds: number) => callRpc<TCinemaResponse>("seek_cinema", { p_sec: seconds });
export const adminStopCinema = () => callRpc<TCinemaResponse>("admin_stop_cinema");

// [정책]: 유튜브 링크에서 11자리 영상 ID만 뽑아요. (R-36)
const YOUTUBE_VIDEO_ID_PATTERN = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/;

export const youtubeId = (url: string) => url.trim().match(YOUTUBE_VIDEO_ID_PATTERN)?.[1] ?? null;

const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;

export function getCinemaPositionSec(cinema: ICinemaState, serverOffsetMs: number) {
  if (!cinema.video_id || cinema.started_at === null) return 0;
  const endAt = cinema.paused_at ?? Date.now() + serverOffsetMs;
  return Math.max(0, (endAt - cinema.started_at) / MS_PER_SECOND);
}

const toTwoDigits = (value: number) => String(value).padStart(2, "0");

export const formatMinutesSeconds = (totalSeconds: number) =>
  `${toTwoDigits(Math.floor(totalSeconds / SECONDS_PER_MINUTE))}:${toTwoDigits(Math.floor(totalSeconds) % SECONDS_PER_MINUTE)}`;

export const REACTIONS = ["♥ 설레요", "ㅋㅋㅋ", "ㅠㅠ 감동", "와…"];

export const INVALID_YOUTUBE_LINK_MESSAGE = "유튜브 영상 링크가 아니에요. youtube.com/watch?v=… 이나 youtu.be/… 링크를 붙여 넣어 주세요.";
const RETRY_LATER_MESSAGE = "잠시 뒤에 다시 시도해 주세요.";

const CINEMA_ERROR_MESSAGES: Record<string, string> = {
  bad_video: INVALID_YOUTUBE_LINK_MESSAGE,
  too_soon: "방금 영상이 바뀌었어요. 10초 뒤에 다시 바꿔 주세요.",
  no_video: "지금은 상영 중인 영상이 없어요.",
  not_signed_in: "로그인이 풀렸어요. 새로고침하거나 다시 로그인해 주세요.",
};

export function cinemaError(error: unknown) {
  if (!(error instanceof RpcError)) return RETRY_LATER_MESSAGE;
  return CINEMA_ERROR_MESSAGES[error.code] ?? RETRY_LATER_MESSAGE;
}

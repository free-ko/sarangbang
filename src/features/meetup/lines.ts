// 고백 · 카페 약속 · 같이 나가기 문구 (PRD 8. 고백 문구와 소리 · 카페 약속 흐름 · 같이 나가기 흐름)

export const CONFESS_SUBWAY = ["저 내려요", "이번 역에서 같이 내릴래요?", "자리 양보해 드릴까요?", "혹시 몇 호선 타세요?"];
export const CONFESS_COMMON = ["오늘부터 손 잡아도 돼요?", "커피 한 잔 할래요?", "자꾸 눈이 가요", "내일도 여기 올 거예요?", "같이 노래 들을래요?", "사실 아까부터 보고 있었어요"];

export const CONFESS_REPLIES = ["좋아요 ♥", "두근두근", "생각해 볼게요", "다음에요"] as const;
/** 이 대답이면 대답한 사람 위로 하트가 터져요 */
export const GOOD_REPLIES = new Set<string>(["좋아요 ♥", "두근두근"]);

export const ROOM_QUICK = ["오늘 하루 어땠어요?", "와 줘서 고마워요", "여기 자주 와요?", "사실 조금 떨려요"];
export const WAITING_LINES = ["언제 오지…", "두근두근", "조금 일찍 왔나?"];

export type TOutingKind = "walk" | "movie";
export const OUTINGS: Record<TOutingKind, { ask: string; yes: string; no: string; asked: string }> = {
  walk: { ask: "번화가 같이 걸을래요?", yes: "좋아요! 같이 걸어요", no: "다음에 같이 걸어요!", asked: "번화가를 같이 걷자고 해요" },
  movie: { ask: "영화 보러 갈래요?", yes: "좋아요! 같이 가요 ♥", no: "다음에 꼭 같이 가요!", asked: "영화 보러 가자고 해요" },
};

export const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** 거절당하거나 바람맞은 횟수. 한국 시간 0시에 처음부터 세고, 이 브라우저에만 저장해요 (R-33) */
const STOOD_KEY = "sarangbang:stood";
const kstDay = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
export function bumpStood(): number {
  let n = 1;
  try {
    const v = JSON.parse(window.localStorage.getItem(STOOD_KEY) ?? "null");
    if (v && v.day === kstDay()) n = Number(v.count) + 1;
    window.localStorage.setItem(STOOD_KEY, JSON.stringify({ day: kstDay(), count: n }));
  } catch {
    // 저장하지 못하면 매번 첫 번째로 세요
  }
  return n;
}

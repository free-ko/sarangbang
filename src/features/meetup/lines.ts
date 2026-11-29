export const CONFESS_SUBWAY = ["저 내려요", "이번 역에서 같이 내릴래요?", "자리 양보해 드릴까요?", "혹시 몇 호선 타세요?"];
export const CONFESS_COMMON = ["오늘부터 손 잡아도 돼요?", "커피 한 잔 할래요?", "자꾸 눈이 가요", "내일도 여기 올 거예요?", "같이 노래 들을래요?", "사실 아까부터 보고 있었어요"];

export const CONFESS_REPLIES = ["좋아요 ♥", "두근두근", "생각해 볼게요", "다음에요"] as const;
export const GOOD_REPLIES = new Set<string>(["좋아요 ♥", "두근두근"]);

export const ROOM_QUICK = ["오늘 하루 어땠어요?", "와 줘서 고마워요", "여기 자주 와요?", "사실 조금 떨려요"];
export const WAITING_LINES = ["언제 오지…", "두근두근", "조금 일찍 왔나?"];

export type TOutingKind = "walk" | "movie";

interface IOutingLines {
  ask: string;
  yes: string;
  no: string;
  asked: string;
}

export const OUTINGS: Record<TOutingKind, IOutingLines> = {
  walk: { ask: "번화가 같이 걸을래요?", yes: "좋아요! 같이 걸어요", no: "다음에 같이 걸어요!", asked: "번화가를 같이 걷자고 해요" },
  movie: { ask: "영화 보러 갈래요?", yes: "좋아요! 같이 가요 ♥", no: "다음에 꼭 같이 가요!", asked: "영화 보러 가자고 해요" },
};

export const pickRandom = <TItem,>(list: readonly TItem[]): TItem => list[Math.floor(Math.random() * list.length)];

interface IStoodRecord {
  day: string;
  count: number;
}

const STOOD_STORAGE_KEY = "sarangbang:stood";
const KST_OFFSET_MS = 9 * 3600_000;
const KST_DATE_KEY_LENGTH = 10;

const getKstDateKey = () => new Date(Date.now() + KST_OFFSET_MS).toISOString().slice(0, KST_DATE_KEY_LENGTH);

// [정책]: 거절당하거나 바람맞은 횟수는 한국 시간 0시에 처음부터 다시 세고, 이 브라우저에만 저장해요. (R-33)
export function countStoodUp(): number {
  let stoodCount = 1;
  try {
    const savedRecord: IStoodRecord | null = JSON.parse(window.localStorage.getItem(STOOD_STORAGE_KEY) ?? "null");
    if (savedRecord && savedRecord.day === getKstDateKey()) stoodCount = Number(savedRecord.count) + 1;
    window.localStorage.setItem(STOOD_STORAGE_KEY, JSON.stringify({ day: getKstDateKey(), count: stoodCount }));
  } catch {
    // [정책]: 저장소를 쓸 수 없으면 매번 첫 번째로 세요.
  }
  return stoodCount;
}

// PRD 7. 장면 상수. 값은 연습 버전과 같아요.

export const WORLD_W = 1280;
export const WORLD_H = 800;
/** 내 이동 속도 (px/s) */
export const SPEED = 230;
/** 마을 너비가 이보다 좁으면 HUD를 마을 아래로 옮겨요 */
export const COMPACT_WIDTH = 760;
/** 레벨별 캐릭터 가로 크기. 세로 = 가로 × 72 / 64 */
export const CHAR_SIZE: Record<number, number> = { 1: 46, 2: 52, 3: 60, 4: 68, 5: 78 };

export type SceneId = "village" | "subway" | "street" | "cafe" | "cinema" | "tree";

export type Rect = { x1: number; x2: number; y1: number; y2: number };

export const SCENES: Record<SceneId, { bounds: Rect; obstacles: Rect[] }> = {
  village: {
    bounds: { x1: 30, x2: 1250, y1: 140, y2: 612 },
    obstacles: [
      { x1: 540, x2: 745, y1: 150, y2: 288 }, // 사랑방 집
      { x1: 206, x2: 266, y1: 362, y2: 402 }, // 우체통
      { x1: 832, x2: 968, y1: 330, y2: 398 }, // 게시판
      { x1: 470, x2: 516, y1: 250, y2: 296 }, // 사랑방 주인
      { x1: 84, x2: 150, y1: 506, y2: 550 }, // 주크박스
      { x1: 728, x2: 804, y1: 516, y2: 558 }, // 사랑 점집
      { x1: 344, x2: 442, y1: 494, y2: 550 }, // 지하철역
    ],
  },
  subway: {
    bounds: { x1: 90, x2: 1000, y1: 362, y2: 560 },
    obstacles: [
      { x1: 436, x2: 468, y1: 452, y2: 480 },
      { x1: 736, x2: 768, y1: 452, y2: 480 },
    ],
  },
  street: {
    bounds: { x1: 60, x2: 1220, y1: 352, y2: 640 },
    obstacles: [
      { x1: 345, x2: 445, y1: 300, y2: 354 },
      { x1: 520, x2: 650, y1: 300, y2: 354 },
      { x1: 715, x2: 865, y1: 300, y2: 354 },
      { x1: 905, x2: 1015, y1: 300, y2: 354 },
      { x1: 580, x2: 700, y1: 494, y2: 544 },
    ],
  },
  cafe: {
    bounds: { x1: 90, x2: 1000, y1: 350, y2: 600 },
    obstacles: [
      { x1: 486, x2: 534, y1: 400, y2: 432 },
      { x1: 226, x2: 274, y1: 490, y2: 522 },
      { x1: 796, x2: 844, y1: 490, y2: 522 },
      { x1: 72, x2: 256, y1: 340, y2: 380 }, // DJ 부스
    ],
  },
  cinema: {
    bounds: { x1: 90, x2: 1000, y1: 380, y2: 600 },
    obstacles: [],
  },
  tree: {
    bounds: { x1: 60, x2: 1220, y1: 470, y2: 640 },
    obstacles: [{ x1: 505, x2: 780, y1: 470, y2: 562 }], // 트리 화분 · 선물 상자
  },
};

/** 장면에 들어올 때 서는 기본 위치 */
export const SPAWN: Record<SceneId, [number, number]> = {
  village: [393, 594],
  subway: [340, 440],
  street: [395, 400],
  cafe: [560, 520],
  cinema: [560, 590],
  tree: [640, 610],
};

export type ZoneId =
  | "mail"
  | "board"
  | "npc"
  | "song"
  | "fortune"
  | "station"
  | "beach"
  | "exit1"
  | "exit2"
  | "tStation"
  | "cafe"
  | "cinema"
  | "lot"
  | "spot_window"
  | "spot_sofa"
  | "spot_corner"
  | "cafeExit"
  | "cafeMusic"
  | "wishTree"
  | "treeExit"
  | "cineScreen"
  | "popcorn"
  | "cinemaExit";

export type Zone = {
  id: ZoneId;
  scene: SceneId;
  label: string;
  /** 원형 범위. test가 있으면 test를 써요 */
  x?: number;
  y?: number;
  r?: number;
  test?: (x: number, y: number) => boolean;
  /** 안내 말풍선 위치. 없으면 캐릭터 머리 위 */
  px?: number;
  py?: number;
};

/** 장소 범위. 위에서부터 먼저 맞는 것을 써요 */
export const ZONES: Zone[] = [
  { id: "mail", scene: "village", x: 236, y: 420, r: 95, label: "편지 쓰기", px: 236, py: 214 },
  { id: "board", scene: "village", x: 900, y: 420, r: 105, label: "게시판 보기", px: 900, py: 180 },
  { id: "npc", scene: "village", x: 494, y: 318, r: 80, label: "사랑방 주인과 이야기하기", px: 590, py: 300 },
  { id: "song", scene: "village", x: 116, y: 562, r: 82, label: "오늘의 사랑 노래 듣기", px: 116, py: 370 },
  { id: "fortune", scene: "village", x: 765, y: 575, r: 80, label: "사랑 운세 보기", px: 765, py: 398 },
  { id: "station", scene: "village", x: 393, y: 562, r: 72, label: "지하철 타기", px: 393, py: 392 },
  { id: "beach", scene: "village", test: (_x, y) => y >= 572, label: "유리병 줍기" },
  { id: "exit1", scene: "subway", x: 300, y: 380, r: 75, label: "사랑방 마을역에서 내리기", px: 300, py: 232 },
  { id: "exit2", scene: "subway", x: 900, y: 380, r: 75, label: "번화가역에서 내리기", px: 900, py: 232 },
  { id: "tStation", scene: "street", x: 395, y: 372, r: 60, label: "지하철 타기", px: 395, py: 210 },
  { id: "cafe", scene: "street", x: 585, y: 372, r: 60, label: "카페 들어가기", px: 585, py: 160 },
  { id: "cinema", scene: "street", x: 790, y: 372, r: 65, label: "영화관 들어가기", px: 790, py: 150 },
  { id: "lot", scene: "street", x: 960, y: 372, r: 55, label: "빈 가게 보기", px: 960, py: 210 },
  { id: "spot_window", scene: "cafe", x: 510, y: 440, r: 80, label: "1층 창가 자리" },
  { id: "spot_sofa", scene: "cafe", x: 250, y: 530, r: 80, label: "푹신한 소파 자리" },
  { id: "spot_corner", scene: "cafe", x: 820, y: 530, r: 80, label: "구석 2인석" },
  { id: "cafeExit", scene: "cafe", x: 560, y: 592, r: 60, label: "카페 나가기" },
  { id: "cafeMusic", scene: "cafe", x: 164, y: 418, r: 72, label: "DJ 부스에서 음악 고르기" },
  { id: "treeExit", scene: "tree", x: 1148, y: 600, r: 90, label: "광장 나가기 (전에 있던 곳으로)" },
  { id: "wishTree", scene: "tree", x: 640, y: 580, r: 110, label: "소원 트리에 소원 걸기 · 소원 보기" },
  { id: "cineScreen", scene: "cinema", x: 600, y: 410, r: 120, label: "영화 같이 보기" },
  { id: "popcorn", scene: "cinema", x: 200, y: 400, r: 80, label: "팝콘 사기" },
  { id: "cinemaExit", scene: "cinema", x: 560, y: 600, r: 50, label: "영화관 나가기" },
];

export const SCENE_NAME: Record<SceneId, string> = {
  village: "사랑방 마을",
  subway: "지하철",
  street: "번화가",
  cafe: "카페",
  cinema: "영화관",
  tree: "소원 트리 광장",
};

/** 채팅 줄 앞에 붙는 장면 이름 */
export const CHAT_TAG: Record<SceneId, string> = { village: "마을", subway: "지하철", street: "번화가", cafe: "카페", cinema: "영화관", tree: "트리" };

export const peopleText = (scene: SceneId, n: number) =>
  ({
    village: `마을 주민 ${n}명이 있어요`,
    subway: `승객 ${n}명이 타고 있어요`,
    street: `번화가에 ${n}명이 있어요`,
    cafe: `손님 ${n}명이 있어요`,
    cinema: `관객 ${n}명이 있어요`,
    tree: `광장에 ${n}명이 있어요`,
  })[scene];

const STREET_SIDE: SceneId[] = ["street", "cafe", "cinema"];

/** 장면에 들어올 때 서는 위치. 카페 · 영화관에서 나오면 그 가게 문 앞이에요 */
export function arrivePos(next: SceneId, prev: SceneId): [number, number] {
  if (next === "street") return prev === "cafe" ? [585, 400] : prev === "cinema" ? [790, 400] : [395, 400];
  return SPAWN[next];
}

export function arriveMsg(next: SceneId, prev: SceneId): string {
  const hop = prev !== "subway" && next !== "subway" && STREET_SIDE.includes(prev) !== STREET_SIDE.includes(next);
  if (hop) return `지하철을 타고 ${SCENE_NAME[next]}에 왔어요`;
  if (next === "subway") return "지하철을 탔어요. 내릴 역의 문 앞에서 Space를 눌러요";
  if (next === "cafe") return "사랑방 카페에 들어왔어요";
  if (next === "cinema") return "사랑방 영화관에 들어왔어요";
  if (next === "tree") return "소원 트리 광장에 왔어요. 트리 앞에서 Space를 눌러 소원을 걸어요";
  if (next === "street") return prev === "subway" ? "번화가역에서 내렸어요" : prev === "cafe" ? "카페에서 나왔어요" : prev === "cinema" ? "영화관에서 나왔어요" : "번화가에 왔어요";
  return prev === "subway" ? "사랑방 마을역에서 내렸어요" : "사랑방 마을로 돌아왔어요";
}

/** 이동 메뉴 카드 (PRD 7. 이동 메뉴) */
export const TRAVEL: { id: SceneId; desc: string; bg: string }[] = [
  { id: "village", desc: "편지, 유리병, 게시판, 노래, 운세가 있어요", bg: "#D6F0E4" },
  { id: "street", desc: "카페와 영화관이 모여 있어요", bg: "#E4DCF0" },
  { id: "subway", desc: "사람과 부딪히면 고백할 수 있어요", bg: "#E9EEF3" },
  { id: "cafe", desc: "약속한 사람과 둘만 이야기해요", bg: "#FFF1DC" },
  { id: "cinema", desc: "유튜브 영상을 같이 봐요", bg: "#F7CDD7" },
  { id: "tree", desc: "모두 함께 키우는 큰 트리에 소원을 걸어요", bg: "#DCEFD8" },
];

export type SpotId = "window" | "sofa" | "corner";

/** 카페 약속 자리. a는 신청한 사람, b는 신청받은 사람 의자예요 */
export const SPOTS: Record<SpotId, { name: string; x: number; y: number; a: [number, number]; b: [number, number] }> = {
  window: { name: "1층 창가 자리", x: 510, y: 430, a: [450, 444], b: [570, 444] },
  sofa: { name: "푹신한 소파 자리", x: 250, y: 520, a: [190, 534], b: [310, 534] },
  corner: { name: "구석 2인석", x: 820, y: 520, a: [760, 534], b: [880, 534] },
};

/** 영화관 커플석 */
export const COUPLE = { x: 650, y: 510, a: [626, 516] as [number, number], b: [674, 516] as [number, number] };

/** 부딪힘 · 고백 · 약속 거리 (PRD 7) */
export const BUMP_DIST = 34;
export const CONFESS_DIST = 64;
export const MEET_DIST = 85;
export const ROOM_KEEP_OUT = 120;
export const COUPLE_KEEP_OUT = 110;

/** 단축키로 걸어갈 장소와 도착 지점 */
export const HOTKEY_TARGETS: Record<string, { zone: ZoneId; place: string; target: (x: number) => [number, number] }> = {
  "1": { zone: "mail", place: "우체통", target: () => [236, 445] },
  "2": { zone: "beach", place: "유리병 바닷가", target: (x) => [Math.max(200, Math.min(1100, x)), 600] },
  "3": { zone: "board", place: "게시판", target: () => [900, 445] },
  "5": { zone: "song", place: "주크박스", target: () => [116, 580] },
  "6": { zone: "fortune", place: "사랑 점집", target: () => [765, 584] },
};

/** 내가 처음 서는 위치 (연습 버전 기준) */
export const START_POS: [number, number] = [300, 470];

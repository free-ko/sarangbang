// PRD 7. 장면 상수. 값은 연습 버전과 같아요.

export const WORLD_W = 1280;
export const WORLD_H = 800;
/** 내 이동 속도 (px/s) */
export const SPEED = 230;
/** 마을 너비가 이보다 좁으면 HUD를 마을 아래로 옮겨요 */
export const COMPACT_WIDTH = 760;
/** 레벨별 캐릭터 가로 크기. 세로 = 가로 × 72 / 64 */
export const CHAR_SIZE: Record<number, number> = { 1: 50, 2: 52, 3: 60, 4: 66, 5: 74 };

export type SceneId = "village" | "subway" | "street" | "cafe" | "cinema";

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
    ],
  },
  cinema: {
    bounds: { x1: 90, x2: 1000, y1: 380, y2: 600 },
    obstacles: [],
  },
};

/** 장면에 들어올 때 서는 기본 위치 */
export const SPAWN: Record<SceneId, [number, number]> = {
  village: [393, 594],
  subway: [340, 440],
  street: [395, 400],
  cafe: [560, 520],
  cinema: [560, 590],
};

export type ZoneId = "mail" | "board" | "npc" | "song" | "fortune" | "station" | "beach";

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

/** 장소 범위. 위에서부터 먼저 맞는 것을 써요. 지하철·번화가·카페·영화관 장소는 T16 이후에 추가해요. */
export const ZONES: Zone[] = [
  { id: "mail", scene: "village", x: 236, y: 420, r: 95, label: "편지 쓰기", px: 236, py: 214 },
  { id: "board", scene: "village", x: 900, y: 420, r: 105, label: "게시판 보기", px: 900, py: 180 },
  { id: "npc", scene: "village", x: 494, y: 318, r: 80, label: "사랑방 주인과 이야기하기", px: 590, py: 300 },
  { id: "song", scene: "village", x: 116, y: 562, r: 82, label: "오늘의 사랑 노래 듣기", px: 116, py: 370 },
  { id: "fortune", scene: "village", x: 765, y: 575, r: 80, label: "사랑 운세 보기", px: 765, py: 398 },
  { id: "station", scene: "village", x: 393, y: 562, r: 72, label: "지하철 타기", px: 393, py: 392 },
  { id: "beach", scene: "village", test: (_x, y) => y >= 572, label: "유리병 줍기" },
];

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

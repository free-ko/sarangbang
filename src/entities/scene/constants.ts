// [정책]: 장면 상수는 PRD 7과 연습 버전의 값을 그대로 따라요.

const WALK_SPEED_PX_PER_SECOND = 230;
const HUD_BELOW_WORLD_MAX_WIDTH = 760;

export const WORLD_W = 1280;
export const WORLD_H = 800;
export const SPEED = WALK_SPEED_PX_PER_SECOND;
export const COMPACT_WIDTH = HUD_BELOW_WORLD_MAX_WIDTH;
export const CHAR_SIZE: Record<number, number> = { 1: 46, 2: 52, 3: 60, 4: 68, 5: 78 };

export type TSceneId = "village" | "subway" | "street" | "cafe" | "cinema" | "boardgame";

export interface IRect {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
}

export interface IPoint {
  x: number;
  y: number;
}

export type TFace = "left" | "right";

export interface IFacingPoint extends IPoint {
  face: TFace;
}

interface ISceneLayout {
  bounds: IRect;
  obstacles: IRect[];
}

const VILLAGE_HOUSE: IRect = { x1: 540, x2: 745, y1: 150, y2: 288 };
const VILLAGE_MAILBOX: IRect = { x1: 206, x2: 266, y1: 362, y2: 402 };
const VILLAGE_BOARD: IRect = { x1: 832, x2: 968, y1: 330, y2: 398 };
const VILLAGE_NPC: IRect = { x1: 470, x2: 516, y1: 250, y2: 296 };
const VILLAGE_JUKEBOX: IRect = { x1: 84, x2: 150, y1: 506, y2: 550 };
const VILLAGE_FORTUNE_HOUSE: IRect = { x1: 728, x2: 804, y1: 516, y2: 558 };
const VILLAGE_STATION: IRect = { x1: 344, x2: 442, y1: 494, y2: 550 };
const STREET_WISH_TREE_AND_GIFTS: IRect = { x1: 505, x2: 775, y1: 578, y2: 646 };
const CAFE_DJ_BOOTH: IRect = { x1: 72, x2: 256, y1: 340, y2: 380 };
const BOARDGAME_BINGO_TABLE: IRect = { x1: 436, x2: 684, y1: 440, y2: 506 };
const BOARDGAME_SIDE_TABLE: IRect = { x1: 156, x2: 284, y1: 506, y2: 540 };

export const SCENES: Record<TSceneId, ISceneLayout> = {
  village: {
    bounds: { x1: 30, x2: 1250, y1: 140, y2: 612 },
    obstacles: [VILLAGE_HOUSE, VILLAGE_MAILBOX, VILLAGE_BOARD, VILLAGE_NPC, VILLAGE_JUKEBOX, VILLAGE_FORTUNE_HOUSE, VILLAGE_STATION],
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
      STREET_WISH_TREE_AND_GIFTS,
    ],
  },
  cafe: {
    bounds: { x1: 90, x2: 1000, y1: 350, y2: 600 },
    obstacles: [
      { x1: 486, x2: 534, y1: 400, y2: 432 },
      { x1: 226, x2: 274, y1: 490, y2: 522 },
      { x1: 796, x2: 844, y1: 490, y2: 522 },
      CAFE_DJ_BOOTH,
    ],
  },
  cinema: {
    bounds: { x1: 90, x2: 1000, y1: 380, y2: 600 },
    obstacles: [],
  },
  boardgame: {
    bounds: { x1: 90, x2: 1000, y1: 380, y2: 600 },
    obstacles: [BOARDGAME_BINGO_TABLE, BOARDGAME_SIDE_TABLE],
  },
};

export const SPAWN: Record<TSceneId, [number, number]> = {
  village: [393, 594],
  subway: [340, 440],
  street: [395, 400],
  cafe: [560, 520],
  cinema: [560, 590],
  boardgame: [560, 588],
};

export type TZoneId =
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
  | "boardgame"
  | "spot_window"
  | "spot_sofa"
  | "spot_corner"
  | "cafeExit"
  | "cafeMusic"
  | "wishTree"
  | "cineScreen"
  | "popcorn"
  | "cinemaExit"
  | "bingoTable"
  | "gameShelf"
  | "boardgameExit";

interface IZoneCircle {
  x?: number;
  y?: number;
  radius?: number;
}

interface IZoneHintPosition {
  promptX?: number;
  promptY?: number;
}

export interface IZone extends IZoneCircle, IZoneHintPosition {
  id: TZoneId;
  scene: TSceneId;
  label: string;
  test?: (x: number, y: number) => boolean;
}

// [주의]: 위에서부터 먼저 맞는 장소를 써요. 순서를 바꾸면 범위가 겹치는 곳에서 다른 장소가 잡혀요.
export const ZONES: IZone[] = [
  { id: "mail", scene: "village", x: 236, y: 420, radius: 95, label: "편지 쓰기", promptX: 236, promptY: 214 },
  { id: "board", scene: "village", x: 900, y: 420, radius: 105, label: "게시판 보기", promptX: 900, promptY: 180 },
  { id: "npc", scene: "village", x: 494, y: 318, radius: 80, label: "사랑방 주인과 이야기하기", promptX: 590, promptY: 300 },
  { id: "song", scene: "village", x: 116, y: 562, radius: 82, label: "오늘의 사랑 노래 듣기", promptX: 116, promptY: 370 },
  { id: "fortune", scene: "village", x: 765, y: 575, radius: 80, label: "사랑 운세 보기", promptX: 765, promptY: 398 },
  { id: "station", scene: "village", x: 393, y: 562, radius: 72, label: "지하철 타기", promptX: 393, promptY: 392 },
  { id: "beach", scene: "village", test: (_x, y) => y >= 572, label: "유리병 줍기" },
  { id: "exit1", scene: "subway", x: 300, y: 380, radius: 75, label: "사랑방 마을역에서 내리기", promptX: 300, promptY: 232 },
  { id: "exit2", scene: "subway", x: 900, y: 380, radius: 75, label: "번화가역에서 내리기", promptX: 900, promptY: 232 },
  { id: "tStation", scene: "street", x: 395, y: 372, radius: 60, label: "지하철 타기", promptX: 395, promptY: 210 },
  { id: "cafe", scene: "street", x: 585, y: 372, radius: 60, label: "카페 들어가기", promptX: 585, promptY: 160 },
  { id: "cinema", scene: "street", x: 790, y: 372, radius: 65, label: "영화관 들어가기", promptX: 790, promptY: 150 },
  { id: "wishTree", scene: "street", x: 640, y: 560, radius: 160, label: "소원 트리에 소원 걸기 · 소원 보기" },
  { id: "boardgame", scene: "street", x: 960, y: 372, radius: 60, label: "보드게임방 들어가기", promptX: 960, promptY: 180 },
  { id: "spot_window", scene: "cafe", x: 510, y: 440, radius: 80, label: "1층 창가 자리" },
  { id: "spot_sofa", scene: "cafe", x: 250, y: 530, radius: 80, label: "푹신한 소파 자리" },
  { id: "spot_corner", scene: "cafe", x: 820, y: 530, radius: 80, label: "구석 2인석" },
  { id: "cafeExit", scene: "cafe", x: 560, y: 592, radius: 60, label: "카페 나가기" },
  { id: "cafeMusic", scene: "cafe", x: 164, y: 418, radius: 72, label: "DJ 부스에서 음악 고르기" },

  { id: "cineScreen", scene: "cinema", x: 600, y: 410, radius: 120, label: "영화 같이 보기" },
  { id: "popcorn", scene: "cinema", x: 200, y: 400, radius: 80, label: "팝콘 사기" },
  { id: "cinemaExit", scene: "cinema", x: 560, y: 600, radius: 50, label: "영화관 나가기" },

  { id: "bingoTable", scene: "boardgame", x: 560, y: 500, radius: 120, label: "데이트 빙고 하기", promptX: 560, promptY: 330 },
  { id: "gameShelf", scene: "boardgame", x: 860, y: 400, radius: 90, label: "보드게임 선반 구경하기", promptX: 860, promptY: 250 },
  { id: "boardgameExit", scene: "boardgame", x: 560, y: 600, radius: 50, label: "보드게임방 나가기" },
];

export const SCENE_NAME: Record<TSceneId, string> = {
  village: "사랑방 마을",
  subway: "지하철",
  street: "번화가",
  cafe: "카페",
  cinema: "영화관",
  boardgame: "보드게임방",
};

export const CHAT_TAG: Record<TSceneId, string> = { village: "마을", subway: "지하철", street: "번화가", cafe: "카페", cinema: "영화관", boardgame: "보드게임방" };

export const peopleText = (scene: TSceneId, count: number) =>
  ({
    village: `마을 주민 ${count}명이 있어요`,
    subway: `승객 ${count}명이 타고 있어요`,
    street: `번화가에 ${count}명이 있어요`,
    cafe: `손님 ${count}명이 있어요`,
    cinema: `관객 ${count}명이 있어요`,
    boardgame: `플레이어 ${count}명이 있어요`,
  })[scene];

const STREET_SIDE: TSceneId[] = ["street", "cafe", "cinema", "boardgame"];
const CAFE_DOOR_POSITION: [number, number] = [585, 400];
const CINEMA_DOOR_POSITION: [number, number] = [790, 400];
const BOARDGAME_DOOR_POSITION: [number, number] = [960, 400];

function streetArrivalPosition(previousScene: TSceneId): [number, number] {
  if (previousScene === "cafe") return [...CAFE_DOOR_POSITION];
  if (previousScene === "cinema") return [...CINEMA_DOOR_POSITION];
  if (previousScene === "boardgame") return [...BOARDGAME_DOOR_POSITION];
  return [...SPAWN.street];
}

export function arrivePos(next: TSceneId, previousScene: TSceneId): [number, number] {
  if (next === "street") return streetArrivalPosition(previousScene);
  return SPAWN[next];
}

function streetArrivalMessage(previousScene: TSceneId): string {
  if (previousScene === "subway") return "번화가역에서 내렸어요";
  if (previousScene === "cafe") return "카페에서 나왔어요";
  if (previousScene === "cinema") return "영화관에서 나왔어요";
  if (previousScene === "boardgame") return "보드게임방에서 나왔어요";
  return "번화가에 왔어요";
}

export function arriveMsg(next: TSceneId, previousScene: TSceneId): string {
  const isRideBetweenAreas =
    previousScene !== "subway" && next !== "subway" && STREET_SIDE.includes(previousScene) !== STREET_SIDE.includes(next);
  if (isRideBetweenAreas) return `지하철을 타고 ${SCENE_NAME[next]}에 왔어요`;
  if (next === "subway") return "지하철을 탔어요. 내릴 역의 문 앞에서 Space를 눌러요";
  if (next === "cafe") return "사랑방 카페에 들어왔어요";
  if (next === "cinema") return "사랑방 영화관에 들어왔어요";
  if (next === "boardgame") return "사랑방 보드게임방에 들어왔어요";
  if (next === "street") return streetArrivalMessage(previousScene);
  if (previousScene === "subway") return "사랑방 마을역에서 내렸어요";
  return "사랑방 마을로 돌아왔어요";
}

interface ITravelCard {
  id: TSceneId;
  desc: string;
  bg: string;
}

export const TRAVEL: ITravelCard[] = [
  { id: "village", desc: "편지, 유리병, 게시판, 노래, 운세가 있어요", bg: "#D6F0E4" },
  { id: "street", desc: "카페 · 영화관, 가운데에 모두의 소원 트리가 있어요", bg: "#E4DCF0" },
  { id: "subway", desc: "사람과 부딪히면 고백할 수 있어요", bg: "#E9EEF3" },
  { id: "cafe", desc: "약속한 사람과 둘만 이야기해요", bg: "#FFF1DC" },
  { id: "cinema", desc: "유튜브 영상을 같이 봐요", bg: "#F7CDD7" },
  { id: "boardgame", desc: "둘이서 데이트 빙고를 해요", bg: "#DDF0F7" },
];

export type TSpotId = "window" | "sofa" | "corner";

type TRequesterSeat = [number, number];
type TInviteeSeat = [number, number];

interface ICafeSpot {
  name: string;
  x: number;
  y: number;
  requesterSeat: TRequesterSeat;
  inviteeSeat: TInviteeSeat;
}

export const SPOTS: Record<TSpotId, ICafeSpot> = {
  window: { name: "1층 창가 자리", x: 510, y: 430, requesterSeat: [450, 444], inviteeSeat: [570, 444] },
  sofa: { name: "푹신한 소파 자리", x: 250, y: 520, requesterSeat: [190, 534], inviteeSeat: [310, 534] },
  corner: { name: "구석 2인석", x: 820, y: 520, requesterSeat: [760, 534], inviteeSeat: [880, 534] },
};

interface ICinemaCoupleSeat {
  x: number;
  y: number;
  leaderSeat: [number, number];
  followerSeat: [number, number];
}

export const COUPLE: ICinemaCoupleSeat = { x: 650, y: 510, leaderSeat: [626, 516], followerSeat: [674, 516] };

export const BUMP_DIST = 34;
export const CONFESS_DIST = 64;
export const MEET_DIST = 85;
export const ROOM_KEEP_OUT = 120;
export const COUPLE_KEEP_OUT = 110;

interface IHotkeyTarget {
  zone: TZoneId;
  place: string;
  target: (x: number) => [number, number];
}

export const HOTKEY_TARGETS: Record<string, IHotkeyTarget> = {
  "1": { zone: "mail", place: "우체통", target: () => [236, 445] },
  "2": { zone: "beach", place: "유리병 바닷가", target: (x) => [Math.max(200, Math.min(1100, x)), 600] },
  "3": { zone: "board", place: "게시판", target: () => [900, 445] },
  "5": { zone: "song", place: "주크박스", target: () => [116, 580] },
  "6": { zone: "fortune", place: "사랑 점집", target: () => [765, 584] },
};

export const START_POS: [number, number] = [300, 470];

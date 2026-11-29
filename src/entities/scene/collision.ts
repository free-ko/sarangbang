import { SCENES, ZONES, type TSceneId, type IZone } from "./constants";

/** 캐릭터 발이 장애물 사각형 안에 들어가는지 */
export const blockedIn = (scene: TSceneId, x: number, y: number) =>
  SCENES[scene].obstacles.some((o) => x > o.x1 && x < o.x2 && y > o.y1 && y < o.y2);

/** 위에서 비스듬히 내려다보는 화면이라 위아래 거리를 1.6배로 봐요 (PRD 7. 부딪힘 · 고백 거리) */
export const charDistance = (a: { x: number; y: number }, x: number, y: number) => Math.hypot(a.x - x, (a.y - y) * 1.6);

export const findZone = (scene: TSceneId, x: number, y: number): IZone | null =>
  ZONES.find(
    (z) => z.scene === scene && (z.test ? z.test(x, y) : Math.hypot(x - z.x!, y - z.y!) < z.r!),
  ) ?? null;

/** 범위 안으로 자르고, 장애물은 x·y 축을 따로 막아서 벽을 따라 미끄러지게 해요 */
export function moveWithin(scene: TSceneId, pos: { x: number; y: number }, nx: number, ny: number) {
  const b = SCENES[scene].bounds;
  nx = Math.max(b.x1, Math.min(b.x2, nx));
  ny = Math.max(b.y1, Math.min(b.y2, ny));
  if (!blockedIn(scene, nx, pos.y)) pos.x = nx;
  if (!blockedIn(scene, pos.x, ny)) pos.y = ny;
}

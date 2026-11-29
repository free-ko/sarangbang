import { SCENES, ZONES, type IPoint, type IZone, type TSceneId } from "./constants";

// [정책]: 위에서 비스듬히 내려다보는 화면이라 위아래 거리를 1.6배로 봐요 (PRD 7. 부딪힘과 고백 거리).
const VERTICAL_DISTANCE_WEIGHT = 1.6;

export const blockedIn = (scene: TSceneId, { x, y }: IPoint) =>
  SCENES[scene].obstacles.some((obstacle) => x > obstacle.x1 && x < obstacle.x2 && y > obstacle.y1 && y < obstacle.y2);

export const charDistance = (from: IPoint, to: IPoint) => Math.hypot(from.x - to.x, (from.y - to.y) * VERTICAL_DISTANCE_WEIGHT);

export const findZone = (scene: TSceneId, { x, y }: IPoint): IZone | null =>
  ZONES.find((zone) => zone.scene === scene && (zone.test ? zone.test(x, y) : Math.hypot(x - zone.x!, y - zone.y!) < zone.radius!)) ?? null;

interface IMoveWithinParams {
  scene: TSceneId;
  position: IPoint;
  target: IPoint;
}

// [정책]: 장애물은 x축과 y축을 따로 막아서 벽을 따라 미끄러지게 해요.
export function moveWithin({ scene, position, target }: IMoveWithinParams) {
  const bounds = SCENES[scene].bounds;
  const nextX = Math.max(bounds.x1, Math.min(bounds.x2, target.x));
  const nextY = Math.max(bounds.y1, Math.min(bounds.y2, target.y));
  if (!blockedIn(scene, { x: nextX, y: position.y })) position.x = nextX;
  if (!blockedIn(scene, { x: position.x, y: nextY })) position.y = nextY;
}

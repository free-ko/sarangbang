"use client";

import { useEffect, useRef, type RefObject } from "react";
import { CHAR_SIZE, SPEED, START_POS, WORLD_H, WORLD_W, ZONES, findZone, moveWithin, type IFacingPoint, type IPoint, type IZone, type TFace, type TSceneId, type TZoneId } from "@/entities/scene";
import { useLatestRef } from "@/shared/hooks";

export type TDir = "left" | "right" | "up" | "down";

export interface IPlayer extends IPoint {
  face: TFace;
  isMoving: boolean;
}

export interface IDirection {
  dx: number;
  dy: number;
}

export interface IFrame {
  deltaSec: number;
  player: IPlayer;
  direction: IDirection;
}

export interface IMoveAttempt {
  from: IPoint;
  to: IPoint;
}

export interface IPromptOverride extends IPoint {
  text: string;
}

export interface IWalkTarget extends IPoint {
  zone: TZoneId;
}

interface IAutoWalk extends IWalkTarget {
  stillSec: number;
}

const MAX_FRAME_SEC = 0.05;
const ONE_SECOND_MS = 1000;
// [정책]: 따라가는 사람은 앞장선 사람 옆 48px 뒤로 걸어요 (R-40).
const FOLLOW_SIDE_PX = 48;
const FOLLOW_BELOW_PX = 6;
const FOLLOW_STOP_PX = 8;
const FOLLOW_SPEED_RATE = 0.95;
const AUTO_ARRIVE_PX = 3;
const AUTO_STUCK_SEC = 0.6;
const STILL_MOVE_PX = 0.5;
const FACE_THRESHOLD = 0.1;
const DEFAULT_LEVEL = 2;
const PROMPT_HEAD_RATE = 1.13;
const PROMPT_GAP_PX = 46;
const STOPPED: IDirection = { dx: 0, dy: 0 };

// [정책]: 실시간으로 보내는 방향은 -1, 0, 1로 줄여서 보내요 (D-13).
const toSignal = (value: number) => Math.sign(Math.round(value * 10));

interface IUseGameLoopParams {
  sceneRef: RefObject<TSceneId>;
  level: number;
  meRef: RefObject<HTMLDivElement | null>;
  promptRef: RefObject<HTMLDivElement | null>;
  promptTextRef: RefObject<HTMLSpanElement | null>;
  mapMeRef: RefObject<HTMLSpanElement | null>;
  isFree: () => boolean;
  onArrive: (zone: IZone) => void;
  onTick?: (frame: IFrame) => void;
  blockAt?: (move: IMoveAttempt) => boolean;
  follow?: () => IFacingPoint | null;
  onFollowBreak?: () => void;
  promptOverride?: () => IPromptOverride | null;
}

// [주의]: 위치는 ref에 두고 프레임마다 DOM transform을 직접 바꿔요. 프레임마다 React 상태를 바꾸면 마을 전체가 다시 그려져요.
export function useGameLoop(params: IUseGameLoopParams) {
  const paramsRef = useLatestRef(params);
  const playerRef = useRef<IPlayer>({ x: START_POS[0], y: START_POS[1], face: "right", isMoving: false });
  const keysRef = useRef<Record<TDir, boolean>>({ left: false, right: false, up: false, down: false });
  const axisRef = useRef<IPoint>({ x: 0, y: 0 });
  const autoWalkRef = useRef<IAutoWalk | null>(null);
  const zoneRef = useRef<IZone | null>(null);

  useEffect(
    function runGameLoop() {
      let frameId = 0;
      let lastFrameAt = performance.now();

      const followLeader = (target: IFacingPoint, deltaSec: number): IDirection => {
        const { sceneRef } = paramsRef.current;
        const player = playerRef.current;
        const offsetX = target.x + (target.face === "left" ? FOLLOW_SIDE_PX : -FOLLOW_SIDE_PX) - player.x;
        const offsetY = target.y + FOLLOW_BELOW_PX - player.y;
        const distance = Math.hypot(offsetX, offsetY);
        if (distance <= FOLLOW_STOP_PX) {
          player.isMoving = false;
          player.face = target.face;
          return STOPPED;
        }
        const step = Math.min(SPEED * FOLLOW_SPEED_RATE * deltaSec, distance);
        moveWithin({ scene: sceneRef.current, position: player, target: { x: player.x + (offsetX / distance) * step, y: player.y + (offsetY / distance) * step } });
        player.face = offsetX < 0 ? "left" : "right";
        player.isMoving = true;
        return { dx: toSignal(offsetX / distance), dy: toSignal(offsetY / distance) };
      };

      const readInput = (isFree: boolean): IDirection => {
        if (!isFree) return STOPPED;
        const keys = keysRef.current;
        const dx = Number(keys.right) - Number(keys.left);
        const dy = Number(keys.down) - Number(keys.up);
        if (dx || dy) return { dx, dy };
        return { dx: axisRef.current.x, dy: axisRef.current.y };
      };

      const autoWalkDirection = (): IDirection => {
        const autoWalk = autoWalkRef.current;
        const player = playerRef.current;
        if (!autoWalk) return STOPPED;
        const offsetX = autoWalk.x - player.x;
        const offsetY = autoWalk.y - player.y;
        const distance = Math.hypot(offsetX, offsetY);
        if (distance <= AUTO_ARRIVE_PX) return STOPPED;
        return { dx: offsetX / distance, dy: offsetY / distance };
      };

      const walk = (direction: IDirection, deltaSec: number) => {
        const { sceneRef, blockAt } = paramsRef.current;
        const player = playerRef.current;
        const length = Math.hypot(direction.dx, direction.dy);
        const from = { x: player.x, y: player.y };
        const to = { x: player.x + (direction.dx / length) * SPEED * deltaSec, y: player.y + (direction.dy / length) * SPEED * deltaSec };
        if (!blockAt?.({ from, to })) moveWithin({ scene: sceneRef.current, position: player, target: to });
        if (Math.abs(direction.dx) > FACE_THRESHOLD) player.face = direction.dx < 0 ? "left" : "right";
        player.isMoving = true;
        const autoWalk = autoWalkRef.current;
        if (autoWalk) autoWalk.stillSec = Math.hypot(player.x - from.x, player.y - from.y) < STILL_MOVE_PX ? autoWalk.stillSec + deltaSec : 0;
      };

      const drawMe = () => {
        const { meRef, mapMeRef } = paramsRef.current;
        const player = playerRef.current;
        const character = meRef.current;
        if (character) {
          character.style.transform = `translate(${player.x}px,${player.y}px)`;
          character.style.zIndex = String(Math.round(player.y));
          character.classList.toggle("walking", player.isMoving);
          character.querySelector(".flip")?.classList.toggle("left", player.face === "left");
        }
        const mapDot = mapMeRef.current;
        if (mapDot) {
          mapDot.style.left = `${(player.x / WORLD_W) * 100}%`;
          mapDot.style.top = `${(player.y / WORLD_H) * 100}%`;
        }
      };

      // [정책]: 단축키로 걷다가 장소에 들어서거나, 0.6초 동안 막히거나, 목표에 닿으면 그 장소를 열어요.
      const finishAutoWalk = (zone: IZone | null) => {
        const autoWalk = autoWalkRef.current;
        const player = playerRef.current;
        if (!autoWalk) return;
        if (zone && zone.id === autoWalk.zone) {
          autoWalkRef.current = null;
          return paramsRef.current.onArrive(zone);
        }
        const isStuck = autoWalk.stillSec > AUTO_STUCK_SEC;
        const isReached = Math.hypot(autoWalk.x - player.x, autoWalk.y - player.y) <= AUTO_ARRIVE_PX;
        if (!isStuck && !isReached) return;
        autoWalkRef.current = null;
        const targetZone = ZONES.find((candidate) => candidate.id === autoWalk.zone);
        if (targetZone) paramsRef.current.onArrive(targetZone);
      };

      const drawPrompt = (zone: IZone | null, isFree: boolean) => {
        const { promptRef, promptTextRef, promptOverride, level } = paramsRef.current;
        const prompt = promptRef.current;
        const promptText = promptTextRef.current;
        if (!prompt || !promptText) return;
        const canShow = isFree && !autoWalkRef.current;
        const override = canShow ? (promptOverride?.() ?? null) : null;
        if (override) {
          prompt.hidden = false;
          promptText.textContent = override.text;
          prompt.style.left = `${override.x}px`;
          prompt.style.top = `${override.y}px`;
          return;
        }
        if (!zone || !canShow) {
          prompt.hidden = true;
          return;
        }
        const player = playerRef.current;
        const headSize = CHAR_SIZE[level] ?? CHAR_SIZE[DEFAULT_LEVEL];
        prompt.hidden = false;
        promptText.textContent = zone.label;
        prompt.style.left = `${zone.promptX ?? player.x}px`;
        prompt.style.top = `${zone.promptY ?? player.y - headSize * PROMPT_HEAD_RATE - PROMPT_GAP_PX}px`;
      };

      const update = (deltaSec: number) => {
        const { isFree: checkFree, sceneRef, follow, onFollowBreak, onTick } = paramsRef.current;
        const player = playerRef.current;
        const isFree = checkFree();
        let direction = readInput(isFree);
        const hasInput = !!(direction.dx || direction.dy);
        const leader = isFree ? (follow?.() ?? null) : null;
        let followDirection = STOPPED;
        if (leader && hasInput) onFollowBreak?.();
        if (leader && !hasInput) followDirection = followLeader(leader, deltaSec);
        if (hasInput) autoWalkRef.current = null;
        if (!hasInput && isFree) direction = autoWalkDirection();

        const isWalking = !!(direction.dx || direction.dy);
        if (isWalking) walk(direction, deltaSec);
        if (!isWalking && !(leader && isFree)) player.isMoving = false;

        let signal = STOPPED;
        if (isWalking) signal = { dx: toSignal(direction.dx), dy: toSignal(direction.dy) };
        else if (player.isMoving) signal = followDirection;
        onTick?.({ deltaSec, player, direction: signal });
        drawMe();

        const zone = findZone(sceneRef.current, player);
        if (zone?.id !== zoneRef.current?.id) zoneRef.current = zone;
        if (isFree) finishAutoWalk(zone);
        drawPrompt(zone, isFree);
      };

      const loop = (frameAt: number) => {
        const deltaSec = Math.min(MAX_FRAME_SEC, (frameAt - lastFrameAt) / ONE_SECOND_MS);
        lastFrameAt = frameAt;
        update(deltaSec);
        frameId = requestAnimationFrame(loop);
      };
      frameId = requestAnimationFrame(loop);
      return function stopGameLoop() {
        cancelAnimationFrame(frameId);
      };
    },
    [paramsRef],
  );

  return {
    data: { playerRef, keysRef },
    actions: {
      currentZone: () => zoneRef.current,
      walkTo: (target: IWalkTarget) => {
        autoWalkRef.current = { ...target, stillSec: 0 };
      },
      setAxis: (axisX: number, axisY: number) => {
        axisRef.current = { x: axisX, y: axisY };
      },
      cancelAutoWalk: () => {
        autoWalkRef.current = null;
      },
      teleport: ({ x, y, face }: IFacingPoint) => {
        const player = playerRef.current;
        player.x = x;
        player.y = y;
        player.face = face;
        player.isMoving = false;
        autoWalkRef.current = null;
        zoneRef.current = null;
      },
      clearKeys: () => {
        keysRef.current = { left: false, right: false, up: false, down: false };
        axisRef.current = { x: 0, y: 0 };
      },
    },
  };
}

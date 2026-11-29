"use client";

import { useEffect, useRef, type RefObject } from "react";
import { CHAR_SIZE, SPEED, START_POS, WORLD_H, WORLD_W, ZONES, findZone, moveWithin, type IZone, type TSceneId, type TZoneId } from "@/entities/scene";

export type TDir = "left" | "right" | "up" | "down";

export interface IPlayer { x: number; y: number; face: "left" | "right"; moving: boolean }

interface IAutoWalk { zone: TZoneId; tx: number; ty: number; still: number }

/** 장소 안내 말풍선 대신 보여 줄 안내 (예: 옆 사람에게 고백하기) */
export interface IPromptOverride { text: string; x: number; y: number }

interface IGameLoopOptions {
  /** 지금 장면. 장면을 옮길 때 렌더를 기다리지 않게 ref로 받아요 */
  sceneRef: RefObject<TSceneId>;
  level: number;
  meRef: RefObject<HTMLDivElement | null>;
  promptRef: RefObject<HTMLDivElement | null>;
  promptTextRef: RefObject<HTMLSpanElement | null>;
  mapMeRef: RefObject<HTMLSpanElement | null>;
  /** 창이 열려 있거나 장면을 옮기는 중이면 false. 매 프레임 읽어요 */
  isFree: () => boolean;
  /** 서 있는 장소가 바뀔 때만 불려요 (React 상태는 이때만 바꿔요) */
  onZoneChange: (zone: IZone | null) => void;
  /** 단축키로 걸어간 장소에 도착했을 때 */
  onArrive: (zone: IZone) => void;
  /** 매 프레임 내 위치를 계산한 뒤 불려요 (다른 참여자 그리기 · 이동 신호 보내기) */
  onTick?: (dt: number, player: IPlayer, dir: { dx: number; dy: number }) => void;
  /** 다른 참여자 · 들어갈 수 없는 자리 때문에 (nx, ny)로 못 가면 true */
  blockAt?: (nx: number, ny: number, x: number, y: number) => boolean;
  /** 같이 산책할 때 따라갈 위치. 방향키를 누르면 onFollowBreak가 불려요 */
  follow?: () => { x: number; y: number; face: "left" | "right" } | null;
  onFollowBreak?: () => void;
  promptOverride?: () => IPromptOverride | null;
}

/**
 * 마을 게임 루프. 위치는 ref에 두고 requestAnimationFrame마다 DOM transform을 직접 바꿔요.
 * 프레임마다 React 상태를 바꾸지 않아요 (PRD 9. 기술 구조).
 */
export function useGameLoop(opts: IGameLoopOptions) {
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });

  const player = useRef<IPlayer>({ x: START_POS[0], y: START_POS[1], face: "right", moving: false });
  const keys = useRef<Record<TDir, boolean>>({ left: false, right: false, up: false, down: false });
  /** 휴대폰 조이스틱(화면을 누른 채 끌기) 방향. 키보드를 누르고 있지 않을 때 써요 */
  const axis = useRef({ x: 0, y: 0 });
  const auto = useRef<IAutoWalk | null>(null);
  const zoneRef = useRef<IZone | null>(null);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const update = (dt: number) => {
      const o = optsRef.current;
      const p = player.current;
      const k = keys.current;
      const free = o.isFree();

      let dx = free ? Number(k.right) - Number(k.left) : 0;
      let dy = free ? Number(k.down) - Number(k.up) : 0;
      if (free && !dx && !dy && (axis.current.x || axis.current.y)) {
        dx = axis.current.x;
        dy = axis.current.y;
      }
      const scene = o.sceneRef.current;
      const target = free ? (o.follow?.() ?? null) : null;
      /** 따라가며 움직인 방향. 키 입력이 없어도 다른 사람에게 이동을 알려야 해요 */
      let followDir = { dx: 0, dy: 0 };
      if (target && (dx || dy)) o.onFollowBreak?.();
      else if (target) {
        // 앞장선 사람 옆 48px 뒤로 따라가요 (R-40)
        const fx = target.x + (target.face === "left" ? 48 : -48) - p.x;
        const fy = target.y + 6 - p.y;
        const fd = Math.hypot(fx, fy);
        if (fd > 8) {
          const st = Math.min(SPEED * 0.95 * dt, fd);
          moveWithin(scene, p, p.x + (fx / fd) * st, p.y + (fy / fd) * st);
          p.face = fx < 0 ? "left" : "right";
          p.moving = true;
          followDir = { dx: Math.sign(Math.round((fx / fd) * 10)), dy: Math.sign(Math.round((fy / fd) * 10)) };
        } else {
          p.moving = false;
          p.face = target.face;
        }
      }
      if (dx || dy) auto.current = null;
      else if (auto.current && free) {
        const ax = auto.current.tx - p.x;
        const ay = auto.current.ty - p.y;
        const ad = Math.hypot(ax, ay);
        if (ad > 3) {
          dx = ax / ad;
          dy = ay / ad;
        }
      }

      if (dx || dy) {
        const len = Math.hypot(dx, dy);
        const px = p.x;
        const py = p.y;
        const nx = p.x + (dx / len) * SPEED * dt;
        const ny = p.y + (dy / len) * SPEED * dt;
        if (!o.blockAt?.(nx, ny, p.x, p.y)) moveWithin(scene, p, nx, ny);
        if (Math.abs(dx) > 0.1) p.face = dx < 0 ? "left" : "right";
        p.moving = true;
        if (auto.current) auto.current.still = Math.hypot(p.x - px, p.y - py) < 0.5 ? auto.current.still + dt : 0;
      } else if (!(target && free)) p.moving = false;

      // 실시간으로 보낼 방향: -1 · 0 · 1 (D-13)
      const sendDir =
        dx || dy ? { dx: Math.sign(Math.round(dx * 10)), dy: Math.sign(Math.round(dy * 10)) } : p.moving ? followDir : { dx: 0, dy: 0 };
      o.onTick?.(dt, p, sendDir);

      // 내 캐릭터 그리기
      const el = o.meRef.current;
      if (el) {
        el.style.transform = `translate(${p.x}px,${p.y}px)`;
        el.style.zIndex = String(Math.round(p.y));
        el.classList.toggle("walking", p.moving);
        el.querySelector(".flip")?.classList.toggle("left", p.face === "left");
      }
      const dot = o.mapMeRef.current;
      if (dot) {
        dot.style.left = `${(p.x / WORLD_W) * 100}%`;
        dot.style.top = `${(p.y / WORLD_H) * 100}%`;
      }

      // 장소 감지
      const zone = findZone(scene, p.x, p.y);
      if (zone?.id !== zoneRef.current?.id) {
        zoneRef.current = zone;
        o.onZoneChange(zone);
      }

      // 단축키 자동 이동: 장소에 들어서거나, 막혀서 0.6초 못 움직이거나, 목표에 닿으면 열어요
      const a = auto.current;
      if (a && free) {
        if (zone && zone.id === a.zone) {
          auto.current = null;
          o.onArrive(zone);
        } else if (a.still > 0.6 || Math.hypot(a.tx - p.x, a.ty - p.y) <= 3) {
          auto.current = null;
          const target = ZONES.find((z) => z.id === a.zone);
          if (target) o.onArrive(target);
        }
      }

      // Space 안내
      const prompt = o.promptRef.current;
      const text = o.promptTextRef.current;
      if (prompt && text) {
        const over = free && !auto.current ? (o.promptOverride?.() ?? null) : null;
        if (over) {
          prompt.hidden = false;
          text.textContent = over.text;
          prompt.style.left = `${over.x}px`;
          prompt.style.top = `${over.y}px`;
        } else if (zone && free && !auto.current) {
          prompt.hidden = false;
          text.textContent = zone.label;
          const size = CHAR_SIZE[o.level] ?? CHAR_SIZE[2];
          prompt.style.left = `${zone.px ?? p.x}px`;
          prompt.style.top = `${zone.py ?? p.y - size * 1.13 - 46}px`;
        } else prompt.hidden = true;
      }
    };

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      update(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return {
    player,
    keys,
    axis,
    /** 지금 서 있는 장소 */
    currentZone: () => zoneRef.current,
    walkTo(zone: TZoneId, tx: number, ty: number) {
      auto.current = { zone, tx, ty, still: 0 };
    },
    isAutoWalking: () => auto.current !== null,
    /** 조이스틱 방향 (-1~1). 0, 0이면 멈춰요 */
    setAxis(x: number, y: number) {
      axis.current.x = x;
      axis.current.y = y;
    },
    cancelAuto() {
      auto.current = null;
    },
    /** 장면을 옮기거나 자리에 앉을 때 바로 그 위치로 옮겨요 */
    teleport(x: number, y: number, face: "left" | "right" = "right") {
      const p = player.current;
      p.x = x;
      p.y = y;
      p.face = face;
      p.moving = false;
      auto.current = null;
      zoneRef.current = null;
    },
    clearKeys() {
      const k = keys.current;
      k.left = k.right = k.up = k.down = false;
      axis.current.x = axis.current.y = 0;
    },
  };
}

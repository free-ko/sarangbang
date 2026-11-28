"use client";

import { useEffect, useRef, type RefObject } from "react";
import { CHAR_SIZE, SPEED, START_POS, WORLD_H, WORLD_W, ZONES, type SceneId, type Zone, type ZoneId } from "./constants";
import { findZone, moveWithin } from "./collision";

export type Dir = "left" | "right" | "up" | "down";

export type Player = { x: number; y: number; face: "left" | "right"; moving: boolean };

type AutoWalk = { zone: ZoneId; tx: number; ty: number; still: number };

type Options = {
  scene: SceneId;
  level: number;
  meRef: RefObject<HTMLDivElement | null>;
  promptRef: RefObject<HTMLDivElement | null>;
  promptTextRef: RefObject<HTMLSpanElement | null>;
  mapMeRef: RefObject<HTMLSpanElement | null>;
  /** 창이 열려 있거나 장면을 옮기는 중이면 false. 매 프레임 읽어요 */
  isFree: () => boolean;
  /** 서 있는 장소가 바뀔 때만 불려요 (React 상태는 이때만 바꿔요) */
  onZoneChange: (zone: Zone | null) => void;
  /** 단축키로 걸어간 장소에 도착했을 때 */
  onArrive: (zone: Zone) => void;
  /** 매 프레임 내 위치를 계산한 뒤 불려요 (다른 참여자 그리기 · 이동 신호 보내기) */
  onTick?: (dt: number, player: Player, dir: { dx: number; dy: number }) => void;
};

/**
 * 마을 게임 루프. 위치는 ref에 두고 requestAnimationFrame마다 DOM transform을 직접 바꿔요.
 * 프레임마다 React 상태를 바꾸지 않아요 (PRD 9. 기술 구조).
 */
export function useGameLoop(opts: Options) {
  const optsRef = useRef(opts);
  useEffect(() => {
    optsRef.current = opts;
  });

  const player = useRef<Player>({ x: START_POS[0], y: START_POS[1], face: "right", moving: false });
  const keys = useRef<Record<Dir, boolean>>({ left: false, right: false, up: false, down: false });
  const auto = useRef<AutoWalk | null>(null);
  const zoneRef = useRef<Zone | null>(null);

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
        moveWithin(o.scene, p, p.x + (dx / len) * SPEED * dt, p.y + (dy / len) * SPEED * dt);
        if (Math.abs(dx) > 0.1) p.face = dx < 0 ? "left" : "right";
        p.moving = true;
        if (auto.current) auto.current.still = Math.hypot(p.x - px, p.y - py) < 0.5 ? auto.current.still + dt : 0;
      } else p.moving = false;

      // 실시간으로 보낼 방향: -1 · 0 · 1 (D-13)
      o.onTick?.(dt, p, { dx: p.moving ? Math.sign(Math.round(dx * 10)) : 0, dy: p.moving ? Math.sign(Math.round(dy * 10)) : 0 });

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
      const zone = findZone(o.scene, p.x, p.y);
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
        if (zone && free && !auto.current) {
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
    /** 지금 서 있는 장소 */
    currentZone: () => zoneRef.current,
    walkTo(zone: ZoneId, tx: number, ty: number) {
      auto.current = { zone, tx, ty, still: 0 };
    },
    isAutoWalking: () => auto.current !== null,
    clearKeys() {
      const k = keys.current;
      k.left = k.right = k.up = k.down = false;
    },
  };
}

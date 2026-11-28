"use client";

import { useEffect, useState } from "react";
import { treeStage, type Wish } from "./wishes";

/** 트리 가운데 · 바닥 · 단계별 높이 (소원이 쌓일수록 트리가 높아져요) */
const CX = 640;
const BASE = 500;
const HEIGHTS = [170, 240, 310, 380, 430];
const halfWidth = (h: number) => h * 0.6;

/**
 * 소원 장식 자리: 원뿔 트리(삼각형) 안에 고르게 퍼뜨려요.
 * 위에서부터의 깊이는 넓이가 고르게 되도록 √, 좌우는 황금비로 흩어요.
 */
function slot(i: number, n: number, h: number) {
  const top = BASE - h;
  const t = 0.2 + 0.76 * Math.sqrt((i + 0.5) / Math.max(n, 30));
  const y = top + t * h;
  const half = halfWidth(h) * t * 0.82;
  const f = ((i * 0.6180339887) % 1) * 2 - 1;
  return { x: CX + f * half, y };
}

/** 층층이 쌓인 가지 (아래쪽 끝이 물결 모양) */
function tierPath(apexY: number, baseY: number, half: number) {
  const waves = 5;
  const step = (half * 2) / waves;
  let d = `M${CX} ${apexY} L${CX + half} ${baseY}`;
  for (let k = 0; k < waves; k++) {
    const x1 = CX + half - step * k;
    d += ` Q${x1 - step / 2} ${baseY + 12} ${x1 - step} ${baseY}`;
  }
  return `${d} Z`;
}

/** 감아 내린 전구 줄: 트리를 비스듬히 가로지르는 곡선 */
function garland(h: number, at: number) {
  const top = BASE - h;
  const y1 = top + h * at;
  const y2 = top + h * (at + 0.16);
  const w1 = halfWidth(h) * at * 0.95;
  const w2 = halfWidth(h) * (at + 0.16) * 0.95;
  return `M${CX - w1} ${y1} Q${CX} ${(y1 + y2) / 2 + 26} ${CX + w2} ${y2}`;
}

/**
 * 소원 트리 광장. 모두가 건 소원 수만큼 트리가 자라고, 소원마다 색 장식이 달려요.
 * 장식에 마우스를 올리면 소원이 보이고, 몇 초마다 소원 하나가 말풍선으로 떠올라요.
 */
export function TreeArt({ wishes, total, festive = false }: { wishes: Wish[]; total: number; festive?: boolean }) {
  const st = treeStage(total);
  const h = HEIGHTS[st.index];
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    if (!wishes.length) return;
    const id = window.setInterval(() => setShown(Math.floor(Math.random() * wishes.length)), 4500);
    return () => window.clearInterval(id);
  }, [wishes.length]);

  const bubble = shown !== null && wishes[shown] ? { w: wishes[shown], p: slot(shown, wishes.length, h) } : null;

  return (
    <div className="scene">
      {/* 하늘과 언덕 */}
      <div className="abs" style={{ left: 0, top: 0, width: 1280, height: 470, background: "linear-gradient(#BFE3F5, #E9F6EC)" }} />
      <svg className="abs" style={{ left: 0, top: 250, zIndex: 1 }} width="1280" height="210" viewBox="0 0 1280 210" aria-hidden="true">
        <path d="M0 210 Q160 40 340 150 Q470 60 620 170 L620 210 Z" fill="#A8D49A" stroke="#2B2A33" strokeWidth="3" />
        <path d="M640 210 Q820 70 980 160 Q1120 30 1280 140 L1280 210 Z" fill="#9CCB8D" stroke="#2B2A33" strokeWidth="3" />
      </svg>
      <div className="abs" style={{ left: 0, top: 450, width: 1280, height: 350, background: "#BFE0B0", borderTop: "3px solid #2B2A33" }} />
      <div className="abs" style={{ left: 360, top: 470, width: 560, height: 180, borderRadius: "50%", background: "#EADBB8", border: "3px solid #2B2A33" }} />
      {/* 울타리 */}
      {Array.from({ length: 14 }, (_, i) => (
        <div key={i} className="abs" style={{ left: 30 + i * 92, top: 430, width: 10, height: 34, background: "#FFF8EE", border: "2.5px solid #2B2A33", borderRadius: 4, zIndex: 440 }} />
      ))}
      <div className="abs" style={{ left: 20, top: 440, width: 1240, height: 8, background: "#FFF8EE", border: "2.5px solid #2B2A33", borderRadius: 4, zIndex: 439 }} />

      {/* 대왕 트리 */}
      <svg className="abs" style={{ left: 0, top: 0, zIndex: 470, pointerEvents: "none" }} width="1280" height="560" viewBox="0 0 1280 560" aria-hidden="true">
        {/* 줄기와 화분 */}
        <rect x={CX - 22} y={BASE - 8} width="44" height="34" fill="#9A6B45" stroke="#2B2A33" strokeWidth="3" />
        <path d={`M${CX - 52} ${BASE + 18} h104 l-10 34 h-84 z`} fill="#C8405E" stroke="#2B2A33" strokeWidth="3" strokeLinejoin="round" />
        <rect x={CX - 58} y={BASE + 12} width="116" height="12" rx="4" fill="#FFD27A" stroke="#2B2A33" strokeWidth="2.5" />
        {/* 가지 4층 */}
        {[0, 1, 2, 3].map((k) => {
          const top = BASE - h;
          return (
            <path
              key={k}
              d={tierPath(top + k * h * 0.19, top + h * (0.34 + k * 0.22), halfWidth(h) * (0.42 + k * 0.19))}
              fill={k % 2 ? "#3E8E5A" : "#4FA266"}
              stroke="#2B2A33"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          );
        })}
        {/* 전구 줄 */}
        {st.index >= 1 &&
          [0.28, 0.5, 0.72].slice(0, st.index >= 3 ? 3 : 2).map((at) => (
            <g key={at}>
              <path d={garland(h, at)} fill="none" stroke="#FFD27A" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
              {Array.from({ length: 7 }, (_, j) => {
                const top = BASE - h;
                const y1 = top + h * at;
                const y2 = top + h * (at + 0.16);
                const w1 = halfWidth(h) * at * 0.95;
                const w2 = halfWidth(h) * (at + 0.16) * 0.95;
                const t = (j + 0.5) / 7;
                const x = (1 - t) * (1 - t) * (CX - w1) + 2 * (1 - t) * t * CX + t * t * (CX + w2);
                const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + 26) + t * t * y2;
                return <circle key={j} className="tree-light" style={{ animationDelay: `${(j % 3) * 0.45}s` }} cx={x} cy={y} r="4.5" fill={["#FFF3B0", "#FF9FB0", "#A9C8FF"][j % 3]} stroke="#2B2A33" strokeWidth="1" />;
              })}
            </g>
          ))}
        {/* 꼭대기 별 */}
        <g className={st.index >= 2 ? "tree-star on" : "tree-star"}>
          <path
            d={`M${CX} ${BASE - h - 30} l9 19 l21 3 l-15 14 l4 21 l-19 -10 l-19 10 l4 -21 l-15 -14 l21 -3 z`}
            fill="#FFD27A"
            stroke="#2B2A33"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
        {/* 선물 상자 */}
        {st.index >= 1 &&
          (
            [
              [CX - 128, 26, "#6C8FD9"],
              [CX - 96, 34, "#E8607A"],
              [CX + 70, 30, "#7DBB6A"],
              [CX + 104, 24, "#A77BD9"],
            ] as const
          )
            .slice(0, st.index + 1)
            .map(([x, size, c], i) => (
              <g key={i}>
                <rect x={x} y={BASE + 52 - size} width={size} height={size} rx="3" fill={c} stroke="#2B2A33" strokeWidth="2.5" />
                <rect x={x + size / 2 - 3} y={BASE + 52 - size} width="6" height={size} fill="#FFD27A" />
                <path d={`M${x + size / 2} ${BASE + 52 - size} q-8 -10 -12 -2 q4 6 12 2 q8 -10 12 -2 q-4 6 -12 2`} fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" />
              </g>
            ))}
      </svg>

      {/* 소원 장식 */}
      {wishes.map((w, i) => {
        const p = slot(i, wishes.length, h);
        return (
          <span
            key={w.id}
            className={`wish-orn${w.is_mine ? " mine" : ""}${festive ? " festive" : ""}`}
            data-delay={i % 5}
            title={`${w.author_nickname}: ${w.body}`}
            style={{ left: p.x, top: p.y, background: w.color, zIndex: 471 }}
          />
        );
      })}

      {bubble && (
        <div key={bubble.w.id + shown} className="wish-bubble" style={{ left: bubble.p.x, top: bubble.p.y - 14, zIndex: 2800 }}>
          <b>{bubble.w.author_nickname}</b> {bubble.w.body}
        </div>
      )}

      {/* 나가는 문: 오른쪽 아래 꽃 아치 (간판이 아치에 붙어 있어요) */}
      <svg className="abs" style={{ left: 1086, top: 512, zIndex: 600 }} width="128" height="118" viewBox="0 0 128 118" aria-hidden="true">
        <rect x="10" y="38" width="16" height="78" rx="4" fill="#9A6B45" stroke="#2B2A33" strokeWidth="3" />
        <rect x="102" y="38" width="16" height="78" rx="4" fill="#9A6B45" stroke="#2B2A33" strokeWidth="3" />
        <path d="M8 46 Q64 -12 120 46" fill="none" stroke="#2B2A33" strokeWidth="16" strokeLinecap="round" />
        <path d="M8 46 Q64 -12 120 46" fill="none" stroke="#7DBB6A" strokeWidth="10" strokeLinecap="round" />
        {[
          [16, 38, "#E8607A"],
          [36, 20, "#FFD27A"],
          [64, 12, "#6C8FD9"],
          [92, 20, "#FFD27A"],
          [112, 38, "#E8607A"],
        ].map(([x, y, c]) => (
          <circle key={`${x}`} cx={x as number} cy={y as number} r="5.5" fill={c as string} stroke="#2B2A33" strokeWidth="1.5" />
        ))}
        <rect x="30" y="40" width="68" height="22" rx="6" fill="#7DBB6A" stroke="#2B2A33" strokeWidth="2.5" />
        <text x="64" y="56" textAnchor="middle" fontFamily="var(--display)" fontSize="13" fill="#FFFFFF">
          나가는 문
        </text>
      </svg>

      {/* 표지판 */}
      <div className="abs" style={{ left: 196, top: 444, width: 8, height: 86, background: "#9A6B45", border: "2.5px solid #2B2A33", borderRadius: 3, zIndex: 529 }} />
      <div className="abs wish-sign" style={{ left: 200, top: 452, zIndex: 530 }}>
        <b>{st.name}</b>
        <span>소원 {total}개{st.left ? ` · ${st.left}개 더 걸리면 자라요` : " · 다 자랐어요!"}</span>
      </div>
    </div>
  );
}

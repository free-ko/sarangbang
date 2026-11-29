"use client";

import { Modal } from "@/shared/ui";
import { CharacterSvg } from "@/shared/character";
import { LEVELS } from "./levels";

const BURSTS: [number, number][] = [
  [-80, -60],
  [80, -50],
  [-70, 50],
  [76, 56],
  [0, -84],
];

interface ILevelUpModalProps {
  level: number;
  color: string;
  onBrag: () => void;
  onClose: () => void;
}

/** 레벨업 창 (US-07). 다른 창이 열려 있으면 그 창을 닫은 뒤에 떠요 */
export function LevelUpModal({ level, color, onBrag, onClose }: ILevelUpModalProps) {
  const now = LEVELS[level - 1];
  const prev = LEVELS[level - 2];
  if (!now || !prev) return null;

  return (
    <Modal title="레벨 업" dark header={false} onClose={onClose}>
      <span style={{ fontSize: 13, color: "var(--honey)", fontWeight: 700 }}>LEVEL UP</span>
      <div className="lvstage">
        <span className="ring" />
        <span className="ring b" />
        <div className="a-grow">
          <CharacterSvg level={now.lv} color={color} width={110} />
        </div>
        {BURSTS.map(([dx, dy], i) => (
          <span key={i} className="burst" style={{ "--dx": `${dx}px`, "--dy": `${dy}px`, animationDelay: `${i * 0.3}s` } as React.CSSProperties}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" fill={i % 2 ? "#FFD27A" : "#F2B6C3"} />
            </svg>
          </span>
        ))}
      </div>
      <h2 style={{ margin: 0, fontFamily: "var(--display)", fontWeight: 400, fontSize: 28 }}>사랑을 먹고 쑥 자랐어요!</h2>
      <p style={{ margin: 0, color: "#E4E2EA" }}>
        Lv.{prev.lv} {prev.name} → Lv.{now.lv} {now.name} · {now.item}
      </p>
      <div className="actions" style={{ width: "100%" }}>
        <button type="button" className="btn honey" onClick={onBrag}>
          마을에 자랑하기
        </button>
      </div>
    </Modal>
  );
}

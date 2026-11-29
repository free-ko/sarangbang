"use client";

import { CharacterSvg } from "@/shared/character";

interface IMobileStatusBarProps {
  level: number;
  levelName: string;
  levelPercent: number;
  color: string;
  peopleText: string;
  unread: number;
  onOpenGrowth: () => void;
  onOpenInbox: () => void;
}

export function MobileStatusBar({ level, levelName, levelPercent, color, peopleText, unread, onOpenGrowth, onOpenInbox }: IMobileStatusBarProps) {
  return (
    <div className="mtop" aria-label="지금 상태">
      <button type="button" className="m-lv" onClick={onOpenGrowth} aria-label={`Lv.${level} ${levelName}. 성장 단계 보기`}>
        <CharacterSvg level={level} color={color} width={26} />
        Lv.{level}
        <span className="bar">
          <span style={{ display: "block", height: "100%", width: `${levelPercent}%`, background: "var(--heart)" }} />
        </span>
      </button>
      <span className="pill" style={{ background: "var(--paper)", height: 34, fontSize: 12, padding: "0 10px" }}>
        <span className="a-pulse" style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--leaf)" }} />
        {peopleText}
      </span>
      <button
        type="button"
        className="pill"
        style={{ position: "relative", height: 34, padding: "0 12px", background: "var(--rose)", color: "var(--white)", fontSize: 13, cursor: "pointer" }}
        onClick={onOpenInbox}
        aria-label={`내 편지함${unread ? `, 새 답장 ${unread}개` : ""}`}
      >
        📮 편지함
        {unread > 0 && <span className="badge">{unread}</span>}
      </button>
    </div>
  );
}

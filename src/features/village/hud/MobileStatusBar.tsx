"use client";

import type { CSSProperties } from "react";
import { CharacterSvg } from "@/shared/character";

const ACTION_PILL_STYLE: CSSProperties = { position: "relative", height: 34, padding: "0 12px", background: "var(--rose)", color: "var(--white)", fontSize: 13, cursor: "pointer" };

interface IMobileStatusBarProps {
  level: number;
  levelName: string;
  levelPercent: number;
  color: string;
  peopleText: string;
  unread: number;
  isGuest: boolean;
  onOpenGrowth: () => void;
  onOpenInbox: () => void;
  onLogin: () => void;
}

export function MobileStatusBar({ level, levelName, levelPercent, color, peopleText, unread, isGuest, onOpenGrowth, onOpenInbox, onLogin }: IMobileStatusBarProps) {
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
      {isGuest ? (
        <button type="button" className="pill" style={ACTION_PILL_STYLE} onClick={onLogin} aria-label="구경 중이에요. 구글로 로그인하기">
          로그인
        </button>
      ) : (
        <button type="button" className="pill" style={ACTION_PILL_STYLE} onClick={onOpenInbox} aria-label={`내 편지함${unread ? `, 새 답장 ${unread}개` : ""}`}>
          📮 편지함
          {unread > 0 && <span className="badge">{unread}</span>}
        </button>
      )}
    </div>
  );
}

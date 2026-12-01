"use client";

import { chatLineText, type IChatLine } from "./Chat";

const RECENT_LINE_COUNT = 2;

interface IMobileQuickBarProps {
  lines: IChatLine[];
  onOpenChat: () => void;
  onOpenMenu: () => void;
}

export function MobileQuickBar({ lines, onOpenChat, onOpenMenu }: IMobileQuickBarProps) {
  return (
    <div className="m-float">
      <div className="m-recent" aria-hidden="true">
        {lines.slice(-RECENT_LINE_COUNT).map((line) => (
          <div key={line.id}>
            {chatLineText(line)}
          </div>
        ))}
      </div>
      <button type="button" className="btn" onClick={onOpenChat}>
        💬 채팅
      </button>
      <button type="button" className="btn primary" onClick={onOpenMenu}>
        ☰ 메뉴
      </button>
    </div>
  );
}

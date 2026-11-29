"use client";

import type { ReactNode } from "react";
import { QUESTS, type TQuestProgress } from "@/features/quests";
import { QuestList } from "./Quests";
import { KeyGuideBody } from "./KeyGuide";
import { SoundOff, SoundOn, useClock } from "./TopBar";

export type TDockPanel = "quests" | "map" | "info" | "keys";

interface IHudDockProps {
  open: TDockPanel | null;
  onToggle: (p: TDockPanel) => void;
  quests: TQuestProgress;
  /** 마을에서만 미니맵을 보여 줘요 */
  map: ReactNode | null;
  weatherText: string | null;
  muted: boolean;
  onToggleSound: () => void;
  onFeedback: () => void;
  /** 도움말 칸: 둘러보기 다시 보기 · 답장 알림 · 안 보기 해제 */
  onTour: () => void;
  notifyOn: boolean;
  onToggleNotify: () => void;
  mutedCount: number;
  onUnmuteAll: () => void;
}

const ICONS: Record<TDockPanel | "feedback", ReactNode> = {
  quests: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 3h11v15a3 3 0 0 1-3 3H6" fill="#FFF1DC" />
      <path d="M8 3a3 3 0 0 0-3 3v12a3 3 0 0 0 6 0V8H5" />
      <path d="M12 8h4M12 12h4" />
    </svg>
  ),
  map: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#D6F0E4" />
      <path d="M9 4v14M15 6v14" />
    </svg>
  ),
  info: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="9" r="4" fill="#FFD27A" />
      <path d="M8 20h9a4 4 0 0 0 0-8 5 5 0 0 0-9.5 1.5A3.3 3.3 0 0 0 8 20z" fill="#FFFFFF" />
    </svg>
  ),
  keys: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="6" width="20" height="12" rx="2" fill="#FFFFFF" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" />
    </svg>
  ),
  feedback: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h16v11H9l-5 4z" fill="#CFE3FA" />
      <path d="M8 9h8M8 12h5" />
    </svg>
  ),
};

function DockButton({ label, active, badge, onClick, children }: { label: string; active?: boolean; badge?: number; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={`dock-btn${active ? " on" : ""}`} aria-pressed={active} aria-label={label} title={label} onClick={onClick}>
      {children}
      <span className="dock-label">{label}</span>
      {!!badge && <span className="badge">{badge}</span>}
    </button>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="card dock-panel">
      <div style={{ fontFamily: "var(--display)", fontSize: 16 }}>{title}</div>
      {children}
    </div>
  );
}

/**
 * 오른쪽 메뉴. 퀘스트 · 지도 · 날씨와 시각 · 조작법은 눌러야 펼쳐지고,
 * 의견 남기기 · 소리는 바로 동작해요. 마을 화면을 가리지 않게 기본은 모두 접혀 있어요.
 */
export function HudDock({ open, onToggle, quests, map, weatherText, muted, onToggleSound, onFeedback, onTour, notifyOn, onToggleNotify, mutedCount, onUnmuteAll }: IHudDockProps) {
  const clock = useClock();
  const left = QUESTS.filter((q) => (quests[q.id] ?? 0) < q.goal).length;

  return (
    <div className="hud dock-wrap" style={{ right: 24, top: 84 }}>
      {open === "quests" && (
        <Panel title="오늘의 퀘스트">
          <QuestList progress={quests} />
          <span className="small">매일 0시에 처음부터 다시 시작해요</span>
        </Panel>
      )}
      {open === "map" && map}
      {open === "info" && (
        <Panel title="지금 사랑방">
          <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 15 }}>
            <span>🕒 {clock}</span>
            <span>{weatherText ? `☁️ ${weatherText}` : "☁️ 날씨를 불러오는 중이에요"}</span>
          </div>
          <span className="small">마을과 번화가 하늘이 서울의 지금 날씨를 따라가요</span>
        </Panel>
      )}
      {open === "keys" && (
        <Panel title="도움말 · 설정">
          <KeyGuideBody />
          <button type="button" className="btn small" onClick={onTour}>
            사랑방 둘러보기 다시 보기
          </button>
          <div className="row-between" style={{ gap: 8 }}>
            <span className="small">답장 오면 브라우저 알림</span>
            <button type="button" className={`btn small${notifyOn ? " primary" : ""}`} aria-pressed={notifyOn} onClick={onToggleNotify}>
              {notifyOn ? "켜짐" : "켜기"}
            </button>
          </div>
          <div className="row-between" style={{ gap: 8 }}>
            <span className="small">안 보기 한 사람 {mutedCount}명</span>
            {mutedCount > 0 && (
              <button type="button" className="btn small" onClick={onUnmuteAll}>
                모두 다시 보기
              </button>
            )}
          </div>
        </Panel>
      )}
      <div className="dock">
        <DockButton label="퀘스트" active={open === "quests"} badge={left} onClick={() => onToggle("quests")}>
          {ICONS.quests}
        </DockButton>
        {map && (
          <DockButton label="지도" active={open === "map"} onClick={() => onToggle("map")}>
            {ICONS.map}
          </DockButton>
        )}
        <DockButton label="날씨" active={open === "info"} onClick={() => onToggle("info")}>
          {ICONS.info}
        </DockButton>
        <DockButton label="도움말" active={open === "keys"} onClick={() => onToggle("keys")}>
          {ICONS.keys}
        </DockButton>
        <DockButton label="의견" onClick={onFeedback}>
          {ICONS.feedback}
        </DockButton>
        <DockButton label={muted ? "소리 켜기" : "소리 끄기"} onClick={onToggleSound}>
          {muted ? <SoundOff /> : <SoundOn />}
        </DockButton>
      </div>
    </div>
  );
}

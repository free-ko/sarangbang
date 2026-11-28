import { QUESTS, type QuestProgress } from "@/features/quests/quests";

export function QuestList({ progress }: { progress: QuestProgress }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
      {QUESTS.map((q) => {
        const p = Math.min(progress[q.id] ?? 0, q.goal);
        const done = p >= q.goal;
        return (
          <div key={q.id} className={`quest${done ? " done" : ""}`}>
            <span className="box">
              {done && (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12l5 5L20 6" />
                </svg>
              )}
            </span>
            <span className="txt" style={{ flex: 1 }}>
              {q.label} {p}/{q.goal}
            </span>
            <b style={{ color: done ? "inherit" : "var(--rose-dark)" }}>{done ? "완료" : `♥+${q.bonus}`}</b>
          </div>
        );
      })}
    </div>
  );
}

export function QuestCard({ progress }: { progress: QuestProgress }) {
  return (
    <div className="hud hud-opt card" style={{ right: 24, top: 268, width: 220, boxSizing: "border-box", padding: "12px 14px", borderRadius: 14, display: "flex", flexDirection: "column", gap: 9 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "var(--display)", fontSize: 16 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 3h11v15a3 3 0 0 1-3 3H6" />
          <path d="M8 3a3 3 0 0 0-3 3v12a3 3 0 0 0 6 0V8H5" />
          <path d="M12 8h4M12 12h4" />
        </svg>
        오늘의 퀘스트
      </div>
      <QuestList progress={progress} />
    </div>
  );
}

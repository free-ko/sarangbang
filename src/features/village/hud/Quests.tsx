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

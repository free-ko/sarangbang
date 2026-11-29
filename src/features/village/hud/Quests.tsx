import { QUESTS, type TQuestProgress } from "@/features/quests";

interface IQuestListProps {
  progress: TQuestProgress;
}

export function QuestList({ progress }: IQuestListProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
      {QUESTS.map((quest) => {
        const questProgress = Math.min(progress[quest.id] ?? 0, quest.goal);
        const isDone = questProgress >= quest.goal;
        return (
          <div key={quest.id} className={`quest${isDone ? " done" : ""}`}>
            <span className="box">
              {isDone && (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12l5 5L20 6" />
                </svg>
              )}
            </span>
            <span className="txt" style={{ flex: 1 }}>
              {quest.label} {questProgress}/{quest.goal}
            </span>
            <b style={{ color: isDone ? "inherit" : "var(--rose-dark)" }}>{isDone ? "완료" : `♥+${quest.bonus}`}</b>
          </div>
        );
      })}
    </div>
  );
}

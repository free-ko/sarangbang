import { FEEDBACK_CATEGORIES, FEEDBACK_STATUS_COLORS, type TFeedbackStatus, type TFeedbackTab } from "./api";

export const FEEDBACK_TABS: { tab: TFeedbackTab; label: string }[] = [
  { tab: "all", label: "전체" },
  { tab: "hot", label: "HOT" },
  ...FEEDBACK_CATEGORIES.map((category) => ({ tab: category, label: category })),
];

export function FeedbackIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h16v11H9l-5 4z" fill="#CFE3FA" />
      <path d="M8 9h8M8 12h5" />
    </svg>
  );
}

interface IStatusPillProps {
  status: TFeedbackStatus;
}

export function StatusPill({ status }: IStatusPillProps) {
  return (
    <span className="status" style={{ background: FEEDBACK_STATUS_COLORS[status] }}>
      {status}
    </span>
  );
}

export function BackToListButton({ onBack }: { onBack: () => void }) {
  return (
    <button type="button" className="btn" onClick={onBack}>
      목록으로
    </button>
  );
}

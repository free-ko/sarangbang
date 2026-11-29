"use client";

import { Modal } from "@/shared/ui";
import { BrokenHeart } from "./icons";

const LONELY_TITLE = "약속 시간이 지났어요";
const LONELY_LINES = ["괜찮아요. 오늘은 혼자 커피를 마셔요.", "오늘 벌써 두 번째예요… 커피가 식어 가요.", "또 차였어요… 그래도 사랑방은 당신 편이에요."];

const getLonelyLine = (stoodCount: number) => LONELY_LINES[Math.min(stoodCount, LONELY_LINES.length) - 1];

interface ILonelyModalProps {
  partner: string;
  count: number;
  onCoffee: () => void;
}

export function LonelyModal({ partner, count, onCoffee }: ILonelyModalProps) {
  return (
    <Modal title={LONELY_TITLE} isDark hasHeader={false} onClose={onCoffee}>
      <span style={{ fontSize: 13, color: "var(--honey)", fontWeight: 700 }}>{LONELY_TITLE}</span>
      <div className="lvstage">
        <div className="a-grow">
          <BrokenHeart size={120} />
        </div>
      </div>
      <h2 style={{ margin: 0, fontFamily: "var(--display)", fontWeight: 400, fontSize: 28 }}>{partner}님이 오지 않았어요</h2>
      <p style={{ margin: 0, color: "#E4E2EA" }}>{getLonelyLine(count)}</p>
      <p className="small" style={{ margin: 0, color: "#C9C7D1" }}>
        오늘 바람맞은 횟수 {count}번
      </p>
      <div className="actions" style={{ width: "100%" }}>
        <button type="button" className="btn honey" onClick={onCoffee}>
          식은 커피 마시기
        </button>
      </div>
    </Modal>
  );
}

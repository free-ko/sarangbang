"use client";

import { useEffect, useRef, useState } from "react";
import { Modal } from "@/shared/ui";
import { CupIcon } from "./icons";

interface IOfferModalProps {
  title: string;
  sub: string;
  quote: string;
  note: string;
  /** 이 시각(Date.now 기준)이 지나면 거절로 보고 닫아요 */
  until: number;
  onAnswer: (accept: boolean) => void;
}

/** 카페 약속 · 같이 나가기 신청을 받았을 때 (US-23, US-28). 30초 안에 답하지 않으면 거절로 봐요 */
export function OfferModal({ title, sub, quote, note, until, onAnswer }: IOfferModalProps) {
  const [left, setLeft] = useState(() => Math.max(0, Math.ceil((until - Date.now()) / 1000)));
  const answerRef = useRef(onAnswer);
  const done = useRef(false);
  useEffect(() => {
    answerRef.current = onAnswer;
  });
  const answer = (v: boolean) => {
    if (done.current) return;
    done.current = true;
    answerRef.current(v);
  };
  useEffect(() => {
    const id = window.setInterval(() => {
      const n = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(n);
      if (n <= 0 && !done.current) {
        done.current = true;
        answerRef.current(false);
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [until]);

  return (
    <Modal title={title} sub={`${sub} · ${left}초`} icon={<CupIcon />} onClose={() => answer(false)}>
      <div className="reply" style={{ background: "var(--rose-soft)", fontSize: 16 }}>
        &ldquo;{quote}&rdquo;
      </div>
      <p className="small" style={{ margin: 0 }}>
        {note}
      </p>
      <div className="actions">
        <button type="button" className="btn" onClick={() => answer(false)}>
          다음에요
        </button>
        <button type="button" className="btn primary" onClick={() => answer(true)}>
          좋아요, 갈게요
        </button>
      </div>
    </Modal>
  );
}

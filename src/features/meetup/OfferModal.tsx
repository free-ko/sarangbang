"use client";

import { useEffect, useRef, useState } from "react";
import { useLatestRef } from "@/shared/hooks";
import { Modal } from "@/shared/ui";
import { CupIcon } from "./icons";

const MS_PER_SECOND = 1000;
const COUNTDOWN_TICK_MS = 500;

const getRemainingSeconds = (until: number) => Math.max(0, Math.ceil((until - Date.now()) / MS_PER_SECOND));

interface IOfferModalProps {
  title: string;
  sub: string;
  quote: string;
  note: string;
  until: number;
  onAnswer: (isAccepted: boolean) => void;
}

export function OfferModal({ title, sub, quote, note, until, onAnswer }: IOfferModalProps) {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => getRemainingSeconds(until));
  const onAnswerRef = useLatestRef(onAnswer);
  const isAnsweredRef = useRef(false);

  const handleAnswer = (isAccepted: boolean) => {
    if (isAnsweredRef.current) return;
    isAnsweredRef.current = true;
    onAnswerRef.current(isAccepted);
  };

  // [정책]: 신청을 받고 until 시각까지 답하지 않으면 거절로 보고 닫아요. (US-23, US-28)
  useEffect(
    function startAnswerCountdown() {
      const timerId = window.setInterval(function tickAnswerCountdown() {
        const nextRemainingSeconds = getRemainingSeconds(until);
        setRemainingSeconds(nextRemainingSeconds);
        if (nextRemainingSeconds > 0 || isAnsweredRef.current) return;
        isAnsweredRef.current = true;
        onAnswerRef.current(false);
      }, COUNTDOWN_TICK_MS);
      return function stopAnswerCountdown() {
        window.clearInterval(timerId);
      };
    },
    [until, onAnswerRef],
  );

  return (
    <Modal title={title} sub={`${sub} · ${remainingSeconds}초`} icon={<CupIcon />} onClose={() => handleAnswer(false)}>
      <div className="reply" style={{ background: "var(--rose-soft)", fontSize: 16 }}>
        &ldquo;{quote}&rdquo;
      </div>
      <p className="small" style={{ margin: 0 }}>
        {note}
      </p>
      <div className="actions">
        <button type="button" className="btn" onClick={() => handleAnswer(false)}>
          다음에요
        </button>
        <button type="button" className="btn primary" onClick={() => handleAnswer(true)}>
          좋아요, 갈게요
        </button>
      </div>
    </Modal>
  );
}

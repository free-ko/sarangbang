"use client";

import { useEffect, useState } from "react";
import { useLatestRef } from "@/shared/hooks";
import { HeartIcon, Modal } from "@/shared/ui";
import { CONFESS_REPLIES } from "./lines";

const REPLY_TIMEOUT_SECONDS = 10;
const ONE_SECOND_MS = 1000;

interface IReplyModalProps {
  name: string;
  line: string;
  onReply: (reply: string) => void;
  onClose: () => void;
}

export function ReplyModal({ name, line, onReply, onClose }: IReplyModalProps) {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(REPLY_TIMEOUT_SECONDS);
  const onCloseRef = useLatestRef(onClose);

  // [정책]: 고백받은 사람이 10초 안에 대답을 고르지 않으면 창이 닫혀요. (R-22)
  useEffect(function startReplyCountdown() {
    const timerId = window.setInterval(function tickReplyCountdown() {
      setRemainingSeconds((previousSeconds) => {
        if (previousSeconds <= 1) window.setTimeout(() => onCloseRef.current(), 0);
        return previousSeconds - 1;
      });
    }, ONE_SECOND_MS);
    return function stopReplyCountdown() {
      window.clearInterval(timerId);
    };
  }, [onCloseRef]);

  return (
    <Modal title={`${name}님의 고백`} sub={`${Math.max(0, remainingSeconds)}초 안에 대답해 주세요`} icon={<HeartIcon size={40} className="a-beat" />} onClose={onClose}>
      <div className="reply" style={{ background: "var(--rose-soft)", fontSize: 18 }}>
        &ldquo;{line}&rdquo;
      </div>
      <div className="chips">
        {CONFESS_REPLIES.map((reply) => (
          <button key={reply} type="button" className="chip line" onClick={() => onReply(reply)}>
            {reply}
          </button>
        ))}
      </div>
      <p className="small" style={{ margin: 0 }}>
        고른 대답은 같은 장면에 있는 모두에게 말풍선으로 보여요. 그냥 닫아도 괜찮아요.
      </p>
    </Modal>
  );
}

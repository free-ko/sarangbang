"use client";

import { useEffect, useRef, useState } from "react";
import { Modal } from "@/shared/ui/Modal";
import { HeartIcon } from "@/shared/ui/icons";
import { CONFESS_REPLIES } from "./lines";

type Props = {
  name: string;
  line: string;
  onReply: (reply: string) => void;
  onClose: () => void;
};

/** 고백받은 사람 화면의 대답 창. 10초 안에 고르지 않으면 닫혀요 (R-22) */
export function ReplyModal({ name, line, onReply, onClose }: Props) {
  const [left, setLeft] = useState(10);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    const id = window.setInterval(() => {
      setLeft((n) => {
        if (n <= 1) window.setTimeout(() => closeRef.current(), 0);
        return n - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <Modal title={`${name}님의 고백`} sub={`${Math.max(0, left)}초 안에 대답해 주세요`} icon={<HeartIcon size={40} className="a-beat" />} onClose={onClose}>
      <div className="reply" style={{ background: "var(--rose-soft)", fontSize: 18 }}>
        &ldquo;{line}&rdquo;
      </div>
      <div className="chips">
        {CONFESS_REPLIES.map((r) => (
          <button key={r} type="button" className="chip line" onClick={() => onReply(r)}>
            {r}
          </button>
        ))}
      </div>
      <p className="small" style={{ margin: 0 }}>
        고른 대답은 같은 장면에 있는 모두에게 말풍선으로 보여요. 그냥 닫아도 괜찮아요.
      </p>
    </Modal>
  );
}

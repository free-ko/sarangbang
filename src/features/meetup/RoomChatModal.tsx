"use client";

import { useEffect, useRef, useState } from "react";
import { Modal } from "@/shared/ui";
import { LockIcon } from "./icons";
import { OUTINGS, ROOM_QUICK, type TOutingKind } from "./lines";

export interface IRoomMsg { id: number; me: boolean; text: string }

interface IRoomChatModalProps {
  partner: string;
  spotName: string;
  log: IRoomMsg[];
  /** 상대가 같이 나가자고 신청했으면 그 종류 */
  asked: TOutingKind | null;
  /** 내가 이미 신청했거나 대답을 기다리는 중이면 true */
  outingLocked: boolean;
  onSend: (text: string) => void;
  onAskOuting: (kind: TOutingKind) => void;
  onAnswerOuting: (accept: boolean) => void;
  /** 자리에서 일어나기 · ESC. block이면 오늘 이 사람의 약속 신청을 받지 않아요 */
  onLeave: (block: boolean) => void;
}

/** 둘만의 자리 대화창 (US-24). 대화는 비공개 채널로만 주고받고 저장하지 않아요 (R-30) */
export function RoomChatModal({ partner, spotName, log, asked, outingLocked, onSend, onAskOuting, onAnswerOuting, onLeave }: IRoomChatModalProps) {
  const [text, setText] = useState("");
  const [block, setBlock] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [log]);

  const send = (t: string) => {
    const v = t.trim();
    if (!v) return;
    onSend(v.slice(0, 60));
    setText("");
    inputRef.current?.focus();
  };

  return (
    <Modal title="둘만의 자리" sub={`${partner}님과 ${spotName} · 다른 사람은 이 대화를 볼 수 없어요`} icon={<LockIcon />} soft onClose={() => onLeave(block)}>
      <div ref={logRef} style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 240, overflow: "auto", padding: 4 }} aria-live="polite">
        {log.length ? (
          log.map((m) => (
            <div key={m.id} className={`msg ${m.me ? "me" : "you"}`}>
              {m.text}
            </div>
          ))
        ) : (
          <p className="small" style={{ margin: 0, textAlign: "center" }}>
            조용한 카페 자리예요. 먼저 말을 걸어 보세요.
          </p>
        )}
      </div>
      <div className="chips">
        {ROOM_QUICK.map((q) => (
          <button key={q} type="button" className="chip line" onClick={() => send(q)}>
            {q}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          ref={inputRef}
          className="fb-input"
          style={{ flex: 1, minWidth: 180 }}
          type="text"
          maxLength={60}
          autoComplete="off"
          placeholder="둘만 볼 수 있는 이야기를 적어요"
          aria-label="둘만의 대화 입력"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send(text);
            }
          }}
        />
        <button type="button" className="btn primary" onClick={() => send(text)}>
          보내기
        </button>
      </div>
      {asked && (
        <div className="reward" style={{ flexWrap: "wrap", background: "var(--lemon)" }}>
          <span style={{ flex: 1, minWidth: 160 }}>
            <b>{partner}님</b>이 {OUTINGS[asked].asked}
          </span>
          <button type="button" className="btn small" onClick={() => onAnswerOuting(false)}>
            다음에요
          </button>
          <button type="button" className="btn small primary" onClick={() => onAnswerOuting(true)}>
            좋아요, 가요!
          </button>
        </div>
      )}
      <div className="field">
        <div className="flabel">같이 나가자고 하기</div>
        <div className="chips">
          {(Object.keys(OUTINGS) as TOutingKind[]).map((k) => (
            <button key={k} type="button" className="chip line" disabled={outingLocked || !!asked} onClick={() => onAskOuting(k)}>
              {OUTINGS[k].ask}
            </button>
          ))}
        </div>
      </div>
      <label className="small" style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
        <input type="checkbox" checked={block} onChange={(e) => setBlock(e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--rose)" }} />
        일어날 때 오늘 이 사람의 약속 신청 받지 않기
      </label>
      <div className="actions">
        <button type="button" className="btn" onClick={() => onLeave(block)}>
          자리에서 일어나기
        </button>
      </div>
    </Modal>
  );
}

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Modal } from "@/shared/ui";
import { LockIcon } from "./icons";
import { OUTINGS, ROOM_QUICK, type TOutingKind } from "./lines";

const MESSAGE_MAX_LENGTH = 60;

export interface IRoomMessage {
  id: number;
  isMine: boolean;
  text: string;
}

interface IRoomChatModalProps {
  partner: string;
  spotName: string;
  log: IRoomMessage[];
  asked: TOutingKind | null;
  isOutingLocked: boolean;
  onSend: (text: string) => void;
  onAskOuting: (kind: TOutingKind) => void;
  onAnswerOuting: (isAccepted: boolean) => void;
  onLeave: (isBlocking: boolean) => void;
}

export function RoomChatModal({ partner, spotName, log, asked, isOutingLocked, onSend, onAskOuting, onAnswerOuting, onLeave }: IRoomChatModalProps) {
  const [draftText, setDraftText] = useState<string>("");
  const [isBlockingPartner, setIsBlockingPartner] = useState<boolean>(false);
  const messageLogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleMessageSend = (messageText: string) => {
    const trimmedText = messageText.trim();
    if (!trimmedText) return;
    onSend(trimmedText.slice(0, MESSAGE_MAX_LENGTH));
    setDraftText("");
    inputRef.current?.focus();
  };

  const handleDraftKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    handleMessageSend(draftText);
  };

  useEffect(
    function scrollToLatestMessage() {
      messageLogRef.current?.scrollTo({ top: messageLogRef.current.scrollHeight });
    },
    [log],
  );

  return (
    <Modal title="둘만의 자리" sub={`${partner}님과 ${spotName} · 다른 사람은 이 대화를 볼 수 없어요`} icon={<LockIcon />} isSoft onClose={() => onLeave(isBlockingPartner)}>
      <div ref={messageLogRef} style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 240, overflow: "auto", padding: 4 }} aria-live="polite">
        {log.length ? (
          log.map((message) => (
            <div key={message.id} className={`msg ${message.isMine ? "me" : "you"}`}>
              {message.text}
            </div>
          ))
        ) : (
          <p className="small" style={{ margin: 0, textAlign: "center" }}>
            조용한 카페 자리예요. 먼저 말을 걸어 보세요.
          </p>
        )}
      </div>
      <div className="chips">
        {ROOM_QUICK.map((quickLine) => (
          <button key={quickLine} type="button" className="chip line" onClick={() => handleMessageSend(quickLine)}>
            {quickLine}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          ref={inputRef}
          className="fb-input"
          style={{ flex: 1, minWidth: 180 }}
          type="text"
          maxLength={MESSAGE_MAX_LENGTH}
          autoComplete="off"
          placeholder="둘만 볼 수 있는 이야기를 적어요"
          aria-label="둘만의 대화 입력"
          value={draftText}
          onChange={(event) => setDraftText(event.target.value)}
          onKeyDown={handleDraftKeyDown}
        />
        <button type="button" className="btn primary" onClick={() => handleMessageSend(draftText)}>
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
          {(Object.keys(OUTINGS) as TOutingKind[]).map((outingKind) => (
            <button key={outingKind} type="button" className="chip line" disabled={isOutingLocked || !!asked} onClick={() => onAskOuting(outingKind)}>
              {OUTINGS[outingKind].ask}
            </button>
          ))}
        </div>
      </div>
      <label className="small" style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
        <input type="checkbox" checked={isBlockingPartner} onChange={(event) => setIsBlockingPartner(event.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--rose)" }} />
        일어날 때 오늘 이 사람의 약속 신청 받지 않기
      </label>
      <div className="actions">
        <button type="button" className="btn" onClick={() => onLeave(isBlockingPartner)}>
          자리에서 일어나기
        </button>
      </div>
    </Modal>
  );
}

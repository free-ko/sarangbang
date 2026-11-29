"use client";

import { useEffect, useState } from "react";
import { HeartIcon, Modal } from "@/shared/ui";
import { letterErrorText, getMyLetters } from "./api";
import type { ILetterView } from "./types";

interface IInboxModalProps {
  onClose: () => void;
  onWrite: () => void;
  onRead: () => void;
}

export function InboxModal({ onClose, onWrite, onRead }: IInboxModalProps) {
  const [letters, setLetters] = useState<ILetterView[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(function loadMyLettersOnOpen() {
    getMyLetters()
      .then((myLetters) => {
        setLetters(myLetters);
        onRead();
      })
      .catch((error) => setErrorMessage(letterErrorText(error)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal title="내 편지함" sub="내가 보낸 고민과 받은 답장이에요" onClose={onClose}>
      {errorMessage && <p className="err">{errorMessage}</p>}
      {!letters && !errorMessage && <p className="small">편지함을 여는 중이에요…</p>}
      {letters && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {letters.length === 0 ? (
            <p style={{ margin: 0, lineHeight: 1.6 }}>아직 보낸 편지가 없어요. 마을 왼쪽 우체통에 첫 고민을 넣어 보세요.</p>
          ) : (
            letters.map((letter) => (
              <div key={letter.id} style={{ display: "flex", flexDirection: "column", gap: 8, padding: 14, background: "var(--white)", border: "2.5px solid var(--ink)", borderRadius: 14 }}>
                <div className="row-between">
                  <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <span className="tagpill">{letter.category}</span>
                    {!!letter.new_replies && (
                      <span className="lvtag" style={{ background: "var(--rose)" }}>
                        새 답장 {letter.new_replies}
                      </span>
                    )}
                  </span>
                  <span className="small" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <HeartIcon size={14} />
                    {letter.hearts} · 답장 {letter.reply_count}
                  </span>
                </div>
                <div className="letter-body" style={{ lineHeight: 1.6 }}>
                  {letter.body}
                </div>
                {letter.replies?.length ? (
                  letter.replies.map((reply) => (
                    <div key={reply.id} className="reply" style={{ background: "var(--lemon)" }}>
                      {reply.body}
                      <div className="who">{reply.author_nickname}</div>
                    </div>
                  ))
                ) : (
                  <p className="small" style={{ margin: 0 }}>
                    답장을 기다리고 있어요. 조금만 기다려 주세요.
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}
      <div className="actions">
        {letters?.length === 0 && (
          <button type="button" className="btn primary" onClick={onWrite}>
            편지 쓰러 가기
          </button>
        )}
        <button type="button" className="btn" onClick={onClose}>
          닫기
        </button>
      </div>
    </Modal>
  );
}

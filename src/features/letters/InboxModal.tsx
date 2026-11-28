"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/shared/ui/Modal";
import { HeartIcon } from "@/shared/ui/icons";
import { errorText, getMyLetters } from "./api";
import type { LetterView } from "./types";

type Props = {
  onClose: () => void;
  onWrite: () => void;
  /** 편지함을 열면 새 답장 수가 0이 돼요 */
  onRead: () => void;
};

/** 내 편지함 (US-05): 내가 보낸 고민과 받은 답장, 최신순 */
export function InboxModal({ onClose, onWrite, onRead }: Props) {
  const [letters, setLetters] = useState<LetterView[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMyLetters()
      .then((ls) => {
        setLetters(ls);
        onRead();
      })
      .catch((e) => setError(errorText(e)));
    // 열릴 때 한 번만 불러와요
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal title="내 편지함" sub="내가 보낸 고민과 받은 답장이에요" onClose={onClose}>
      {error && <p className="err">{error}</p>}
      {!letters && !error && <p className="small">편지함을 여는 중이에요…</p>}
      {letters && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {letters.length === 0 ? (
            <p style={{ margin: 0, lineHeight: 1.6 }}>아직 보낸 편지가 없어요. 마을 왼쪽 우체통에 첫 고민을 넣어 보세요.</p>
          ) : (
            letters.map((l) => (
              <div key={l.id} style={{ display: "flex", flexDirection: "column", gap: 8, padding: 14, background: "var(--white)", border: "2.5px solid var(--ink)", borderRadius: 14 }}>
                <div className="row-between">
                  <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <span className="tagpill">{l.category}</span>
                    {!!l.new_replies && (
                      <span className="lvtag" style={{ background: "var(--rose)" }}>
                        새 답장 {l.new_replies}
                      </span>
                    )}
                  </span>
                  <span className="small" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <HeartIcon size={14} />
                    {l.hearts} · 답장 {l.reply_count}
                  </span>
                </div>
                <div className="letter-body" style={{ lineHeight: 1.6 }}>
                  {l.body}
                </div>
                {l.replies?.length ? (
                  l.replies.map((r) => (
                    <div key={r.id} className="reply" style={{ background: "var(--lemon)" }}>
                      {r.body}
                      <div className="who">{r.author_nickname}</div>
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

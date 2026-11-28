"use client";

import { useRef, useState } from "react";
import { Modal } from "@/shared/ui/Modal";
import { HeartIcon } from "@/shared/ui/icons";
import type { LoveResult } from "@/shared/supabase/rpc";
import { sendLetter, errorText } from "./api";
import { drafts } from "./drafts";
import { MailboxIcon } from "./icons";
import { CATEGORIES, type Category } from "./types";

type Props = {
  nickname: string;
  onClose: () => void;
  onSent: (result: LoveResult) => void;
};

/** 우체통에 고민 넣기 (US-03) */
export function LetterModal({ nickname, onClose, onSent }: Props) {
  const [category, setCategory] = useState<Category>(() => {
    const saved = drafts.category();
    return (CATEGORIES as readonly string[]).includes(saved ?? "") ? (saved as Category) : CATEGORIES[0];
  });
  const [text, setText] = useState(() => drafts.letter());
  const [restored] = useState(() => drafts.letter() !== "");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const send = async () => {
    if (!text.trim()) {
      setError("고민을 한 글자 이상 적어 주세요.");
      textRef.current?.focus();
      return;
    }
    setSending(true);
    try {
      const result = await sendLetter(category, text);
      drafts.clearLetter();
      onSent(result);
    } catch (e) {
      setError(errorText(e, "오늘은 편지를 10통까지 보낼 수 있어요. 내일 또 써 주세요."));
      setSending(false);
    }
  };

  return (
    <Modal
      title="우체통에 고민 넣기"
      sub="이름 없이 닉네임으로만 보이고, 쓴 시각도 보여 주지 않아요."
      icon={<MailboxIcon />}
      onClose={onClose}
      isDirty={() => text.trim() !== ""}
    >
      <div className="field">
        <div className="flabel">어떤 고민인가요?</div>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip${c === category ? " on" : ""}`}
              aria-pressed={c === category}
              onClick={() => {
                setCategory(c);
                drafts.setCategory(c);
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <label className="flabel" htmlFor="letterText">
          To. 사랑방에게
        </label>
        <textarea
          ref={textRef}
          id="letterText"
          className="lined"
          rows={6}
          maxLength={500}
          placeholder="요즘 마음에 걸리는 사랑 고민을 적어 주세요"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
            drafts.setLetter(e.target.value);
          }}
        />
        <div className="row-between small">
          <span>From. {nickname}</span>
          <span>{text.length} / 500자</span>
        </div>
        {restored && (
          <p className="small" style={{ margin: 0 }}>
            쓰던 내용을 불러왔어요.
          </p>
        )}
        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="reward">
        <HeartIcon size={22} className="a-beat" />
        <span style={{ flex: 1 }}>
          편지를 보내면 내 캐릭터가 <b>사랑 3개</b>를 먹어요. 답장이 오면 더 받아요.
        </span>
      </div>
      <div className="actions">
        <button type="button" className="btn" onClick={onClose}>
          다음에 쓸게요
        </button>
        <button type="button" className="btn primary" onClick={send} disabled={sending}>
          {sending ? "넣는 중…" : "우체통에 넣기"} <span className="plus">+3 사랑</span>
        </button>
      </div>
    </Modal>
  );
}

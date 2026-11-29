"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { HeartIcon, Modal } from "@/shared/ui";
import type { ILoveResult } from "@/shared/supabase";
import { sendLetter, letterErrorText } from "./api";
import { drafts } from "./drafts";
import { MailboxIcon } from "./icons";
import { CATEGORIES, type TCategory } from "./types";

const LETTER_MAX_LENGTH = 500;
const EMPTY_LETTER_MESSAGE = "고민을 한 글자 이상 적어 주세요.";
const LETTER_DAILY_LIMIT_MESSAGE = "오늘은 편지를 10통까지 보낼 수 있어요. 내일 또 써 주세요.";

interface ILetterModalProps {
  nickname: string;
  onClose: () => void;
  onSent: (result: ILoveResult) => void;
}

function isCategory(value: string | undefined): value is TCategory {
  return (CATEGORIES as readonly string[]).includes(value ?? "");
}

function readSavedCategory(): TCategory {
  const savedCategory = drafts.category();
  if (isCategory(savedCategory)) return savedCategory;
  return CATEGORIES[0];
}

export function LetterModal({ nickname, onClose, onSent }: ILetterModalProps) {
  const [category, setCategory] = useState<TCategory>(readSavedCategory);
  const [text, setText] = useState<string>(() => drafts.letter());
  const [isRestored] = useState<boolean>(() => drafts.letter() !== "");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState<boolean>(false);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const handleCategoryClick = (nextCategory: TCategory) => {
    setCategory(nextCategory);
    drafts.setCategory(nextCategory);
  };

  const handleTextChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setText(event.target.value);
    setErrorMessage(null);
    drafts.setLetter(event.target.value);
  };

  const handleSendClick = async () => {
    if (!text.trim()) {
      setErrorMessage(EMPTY_LETTER_MESSAGE);
      textRef.current?.focus();
      return;
    }
    setIsSending(true);
    try {
      const result = await sendLetter(category, text);
      drafts.clearLetter();
      onSent(result);
    } catch (error) {
      setErrorMessage(letterErrorText(error, LETTER_DAILY_LIMIT_MESSAGE));
      setIsSending(false);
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
          {CATEGORIES.map((categoryOption) => (
            <button
              key={categoryOption}
              type="button"
              className={`chip${categoryOption === category ? " on" : ""}`}
              aria-pressed={categoryOption === category}
              onClick={() => handleCategoryClick(categoryOption)}
            >
              {categoryOption}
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
          maxLength={LETTER_MAX_LENGTH}
          placeholder="요즘 마음에 걸리는 사랑 고민을 적어 주세요"
          value={text}
          onChange={handleTextChange}
        />
        <div className="row-between small">
          <span>From. {nickname}</span>
          <span>
            {text.length} / {LETTER_MAX_LENGTH}자
          </span>
        </div>
        {isRestored && (
          <p className="small" style={{ margin: 0 }}>
            쓰던 내용을 불러왔어요.
          </p>
        )}
        {errorMessage && (
          <p className="err" role="alert">
            {errorMessage}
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
        <button type="button" className="btn primary" onClick={handleSendClick} disabled={isSending}>
          {isSending ? "넣는 중…" : "우체통에 넣기"} <span className="plus">+3 사랑</span>
        </button>
      </div>
    </Modal>
  );
}

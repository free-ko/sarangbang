"use client";

import { useEffect, useState } from "react";
import { Modal, toast } from "@/shared/ui";
import { OWNER_LETTER_MAX_LENGTH, formatLetterDate, getMyOwnerLetters, markOwnerRepliesSeen, ownerLetterErrorText, sendOwnerLetter, type IOwnerLetter } from "./api";

function EnvelopeIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" fill="#FFF1DC" />
      <path d="M3 7l9 6 9-6" />
      <path d="M12 15.5s-2-1.3-2.6-2.4a1.4 1.4 0 0 1 2.6-.9 1.4 1.4 0 0 1 2.6.9c-.6 1.1-2.6 2.4-2.6 2.4z" fill="#E8607A" stroke="none" />
    </svg>
  );
}

interface IOwnerLetterModalProps {
  onBack: () => void;
  onClose: () => void;
}

// [정책]: 주인장에게 쓰는 편지는 사랑방 주인(운영자)만 읽어요. 게시판에 올라가지 않아요.
export function OwnerLetterModal({ onBack, onClose }: IOwnerLetterModalProps) {
  const [body, setBody] = useState<string>("");
  const [letters, setLetters] = useState<IOwnerLetter[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState<boolean>(false);

  const handleSend = async () => {
    if (!body.trim()) return setErrorMessage("한 글자 이상 적어 주세요.");
    setIsSending(true);
    try {
      await sendOwnerLetter(body);
      setBody("");
      setErrorMessage(null);
      toast("사랑방 주인에게 편지를 보냈어요. 답장이 오면 여기서 볼 수 있어요");
      setLetters(await getMyOwnerLetters());
    } catch (error) {
      setErrorMessage(ownerLetterErrorText(error));
    } finally {
      setIsSending(false);
    }
  };

  useEffect(function loadMyLetters() {
    getMyOwnerLetters()
      .then((myLetters) => {
        setLetters(myLetters);
        if (myLetters.some((letter) => letter.is_new_reply)) void markOwnerRepliesSeen().catch(() => {});
      })
      .catch(() => setLetters([]));
  }, []);

  return (
    <Modal title="주인장에게 편지" sub="사랑방 주인만 읽어요. 바라는 점, 고마운 점, 무엇이든 괜찮아요" icon={<EnvelopeIcon />} onClose={onClose} isDirty={() => body.trim() !== ""}>
      <div className="field">
        <label className="flabel" htmlFor="ownerLetterBody">
          편지 쓰기
        </label>
        <textarea
          id="ownerLetterBody"
          className="lined"
          rows={4}
          maxLength={OWNER_LETTER_MAX_LENGTH}
          placeholder="사랑방 주인에게 하고 싶은 말을 적어 주세요"
          value={body}
          onChange={(event) => {
            setBody(event.target.value);
            setErrorMessage(null);
          }}
        />
        <div className="row-between small">
          <span>쓴 순간의 닉네임으로 전해져요 · 하루 3통까지</span>
          <span>
            {body.length} / {OWNER_LETTER_MAX_LENGTH}자
          </span>
        </div>
        {errorMessage && (
          <p className="err" role="alert">
            {errorMessage}
          </p>
        )}
      </div>
      <div className="actions">
        <button type="button" className="btn" onClick={onBack}>
          주인과 이야기하기
        </button>
        <button type="button" className="btn primary" onClick={handleSend} disabled={isSending}>
          {isSending ? "보내는 중…" : "편지 보내기"}
        </button>
      </div>

      {letters && letters.length > 0 && (
        <div className="field">
          <div className="flabel">내가 보낸 편지</div>
          <div className="owner-letters">
            {letters.map((letter) => (
              <div key={letter.id} className="owner-letter">
                <div className="small">{formatLetterDate(letter.created_at)}</div>
                <div className="owner-letter-body">{letter.body}</div>
                {letter.reply ? (
                  <div className={`owner-letter-reply${letter.is_new_reply ? " new" : ""}`}>
                    <b>사랑방 주인{letter.is_new_reply ? " · 새 답장" : ""}</b>
                    {letter.reply}
                  </div>
                ) : (
                  <div className="small">주인이 읽고 답장을 준비하고 있어요</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

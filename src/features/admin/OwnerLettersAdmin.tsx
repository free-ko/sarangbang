"use client";

import { useEffect, useState, type SyntheticEvent } from "react";
import { OWNER_LETTER_MAX_LENGTH, adminOwnerLetters, adminReplyOwnerLetter, formatLetterDate, ownerLetterErrorText, type IAdminOwnerLetter } from "@/features/ownerLetters";
import { toast } from "@/shared/ui";

interface IOwnerLetterReplyProps {
  letter: IAdminOwnerLetter;
  onReplied: () => void;
}

function OwnerLetterReply({ letter, onReplied }: IOwnerLetterReplyProps) {
  const [reply, setReply] = useState<string>(letter.reply ?? "");
  const [isSending, setIsSending] = useState<boolean>(false);

  const handleReply = async () => {
    setIsSending(true);
    try {
      await adminReplyOwnerLetter(letter.id, reply);
      toast(`${letter.nickname}님에게 답장했어요`);
      onReplied();
    } catch (error) {
      toast(ownerLetterErrorText(error));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="owner-letter">
      <div className="row-between small">
        <b>{letter.nickname}</b>
        <span>{formatLetterDate(letter.created_at)}</span>
      </div>
      <div className="owner-letter-body">{letter.body}</div>
      <textarea className="lined" rows={2} maxLength={OWNER_LETTER_MAX_LENGTH} placeholder="답장을 적어 주세요" value={reply} onChange={(event) => setReply(event.target.value)} />
      <div className="row-between small">
        <span>{letter.replied_at ? `${formatLetterDate(letter.replied_at)}에 답장했어요` : "아직 답장하지 않았어요"}</span>
        <button type="button" className="btn small primary" onClick={handleReply} disabled={isSending || !reply.trim()}>
          {letter.reply ? "답장 고치기" : "답장 보내기"}
        </button>
      </div>
    </div>
  );
}

// [정책]: 주인장에게 온 편지는 쓴 순간의 닉네임과 내용만 보여 주고 사용자 id는 내려받지 않아요.
export function OwnerLettersAdmin() {
  const [letters, setLetters] = useState<IAdminOwnerLetter[] | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const load = () =>
    adminOwnerLetters()
      .then(setLetters)
      .catch(() => setLetters([]));

  const handleToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
    setIsOpen(event.currentTarget.open);
  };

  const unansweredCount = letters?.filter((letter) => !letter.reply).length ?? 0;

  useEffect(
    function loadLettersWhenOpened() {
      if (!isOpen || letters) return;
      void load();
    },
    [isOpen, letters],
  );

  return (
    <details className="card" style={{ padding: 16 }} onToggle={handleToggle}>
      <summary style={{ fontFamily: "var(--display)", fontSize: 20, cursor: "pointer" }}>주인장에게 온 편지{unansweredCount > 0 ? ` · 답장 기다림 ${unansweredCount}` : ""}</summary>
      <div className="owner-letters" style={{ marginTop: 10 }}>
        {!letters && <p className="small">불러오는 중이에요…</p>}
        {letters?.length === 0 && <p className="small">아직 온 편지가 없어요.</p>}
        {letters?.map((letter) => (
          <OwnerLetterReply key={letter.id} letter={letter} onReplied={() => void load()} />
        ))}
      </div>
    </details>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { callRpc } from "@/shared/supabase";
import { letterErrorText } from "@/features/letters";
import { adminStopCinema } from "@/features/cinema";
import { StatsPanel } from "./StatsPanel";
import { ChatAdmin } from "./ChatAdmin";
import { OwnerLettersAdmin } from "./OwnerLettersAdmin";
import { ReportsAdmin } from "./ReportsAdmin";

interface IAdminReply {
  id: string;
  body: string;
  author_nickname: string;
  is_deleted: boolean;
}

interface IAdminLetter {
  id: string;
  category: string;
  body: string;
  author_nickname: string;
  hearts: number;
  report_count: number;
  hidden_by_reports: boolean;
  is_deleted: boolean;
  replies: IAdminReply[];
}

type TDeleteTarget = "letter" | "reply";

const ADMIN_PAGE_SIZE = 50;

const DELETE_ACTIONS: Record<TDeleteTarget, { confirmMessage: string; rpcName: string }> = {
  letter: { confirmMessage: "이 편지를 지울까요? 모든 참여자 화면에서 사라져요.", rpcName: "admin_delete_letter" },
  reply: { confirmMessage: "이 답장을 지울까요?", rpcName: "admin_delete_reply" },
};

function markLetterDeleted(letters: IAdminLetter[], letterId: string): IAdminLetter[] {
  return letters.map((letter) => (letter.id === letterId ? { ...letter, is_deleted: true } : letter));
}

function markReplyDeleted(letters: IAdminLetter[], replyId: string): IAdminLetter[] {
  return letters.map((letter) => ({
    ...letter,
    replies: letter.replies.map((reply) => (reply.id === replyId ? { ...reply, is_deleted: true } : reply)),
  }));
}

// [정책]: 운영자 화면은 신고 많은 순으로 보여 주고, 글쓴이 정보는 내려받지 않아요. (US-09, R-05)
export function AdminBoard() {
  const [letters, setLetters] = useState<IAdminLetter[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);

  const loadLetters = useCallback(async (offset: number) => {
    try {
      const page = await callRpc<IAdminLetter[]>("admin_list", { p_limit: ADMIN_PAGE_SIZE, p_offset: offset });
      setLetters((previousLetters) => (offset === 0 ? page : [...(previousLetters ?? []), ...page]));
      setHasMore(page.length === ADMIN_PAGE_SIZE);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(letterErrorText(error));
    }
  }, []);

  const handleDelete = async (target: TDeleteTarget, id: string) => {
    const { confirmMessage, rpcName } = DELETE_ACTIONS[target];
    if (!window.confirm(confirmMessage)) return;
    try {
      await callRpc(rpcName, { p_id: id });
      const markDeleted = target === "letter" ? markLetterDeleted : markReplyDeleted;
      setLetters((previousLetters) => markDeleted(previousLetters ?? [], id));
    } catch (error) {
      setErrorMessage(letterErrorText(error));
    }
  };

  const handleStopCinemaClick = async () => {
    try {
      await adminStopCinema();
      window.alert("상영을 멈추고 영상을 내렸어요. 영화관에 다시 들어오는 사람부터 빈 스크린이 보여요.");
    } catch (error) {
      setErrorMessage(letterErrorText(error));
    }
  };

  useEffect(
    function loadFirstPage() {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadLetters(0);
    },
    [loadLetters],
  );

  return (
    <div className="wrap" style={{ maxWidth: 900 }}>
      <div className="row-between">
        <h1 style={{ margin: 0, fontFamily: "var(--display)", fontWeight: 400, fontSize: 28 }}>사랑방 운영자</h1>
        <Link className="btn small" href="/">
          마을로 돌아가기
        </Link>
      </div>
      <StatsPanel />
      <OwnerLettersAdmin />
      <ChatAdmin />
      <ReportsAdmin />
      <div className="card row-between" style={{ padding: 16, gap: 12, flexWrap: "wrap" }}>
        <span>영화관에 맞지 않는 영상이 상영 중이면 멈추고 내릴 수 있어요. 누가 올렸는지는 볼 수 없어요 (R-38).</span>
        <button type="button" className="btn small" onClick={handleStopCinemaClick}>
          영화관 상영 멈추기
        </button>
      </div>
      <p className="note">신고가 많은 글부터 보여요. 운영자도 글쓴이는 볼 수 없어요. 지운 글은 모든 참여자 화면에서 사라지고 기록만 남아요.</p>
      {errorMessage && <p className="err">{errorMessage}</p>}
      {!letters && !errorMessage && <p className="small">불러오는 중이에요…</p>}
      {letters?.length === 0 && <p>아직 편지가 없어요.</p>}
      {letters?.map((letter) => (
        <div key={letter.id} className="card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10, opacity: letter.is_deleted ? 0.5 : 1 }}>
          <div className="row-between">
            <span style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              <span className="tagpill">{letter.category}</span>
              {letter.report_count > 0 && (
                <span className="hot" style={{ fontSize: 12 }}>
                  신고 {letter.report_count}
                </span>
              )}
              {letter.hidden_by_reports && <span className="status">신고로 숨김</span>}
              {letter.is_deleted && <span className="status">지움</span>}
            </span>
            <span className="small">
              {letter.author_nickname} · 공감 {letter.hearts}
            </span>
          </div>
          <div className="letter-body" style={{ lineHeight: 1.6 }}>
            {letter.body}
          </div>
          {letter.replies.map((reply) => (
            <div key={reply.id} className="reply row-between" style={{ background: "var(--white)", opacity: reply.is_deleted ? 0.5 : 1 }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                {reply.body}
                <div className="who">
                  {reply.author_nickname}
                  {reply.is_deleted ? " · 지움" : ""}
                </div>
              </span>
              {!reply.is_deleted && (
                <button type="button" className="btn small" onClick={() => handleDelete("reply", reply.id)}>
                  답장 지우기
                </button>
              )}
            </div>
          ))}
          {!letter.is_deleted && (
            <div className="actions">
              <button type="button" className="btn small" onClick={() => handleDelete("letter", letter.id)}>
                편지 지우기
              </button>
            </div>
          )}
        </div>
      ))}
      {hasMore && (
        <button type="button" className="btn small" onClick={() => loadLetters(letters?.length ?? 0)}>
          더 불러오기
        </button>
      )}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Modal } from "@/shared/ui/Modal";
import { HeartIcon } from "@/shared/ui/icons";
import { toast } from "@/shared/ui/toast";
import type { LoveResult } from "@/shared/supabase/rpc";
import { errorText, getLetter, getRandomLetter, hideLetter, likeLetter, reportLetter, sendReply } from "./api";
import { drafts } from "./drafts";
import { BottleIcon } from "./icons";
import type { LetterView } from "./types";

const REPLY_BG = ["#FFF1B8", "#CFE3FA", "#D6F0E4", "#F7CDD7"];

type Props =
  | { from: "beach"; letterId?: undefined; onBack?: undefined }
  | { from: "board"; letterId: string; onBack: () => void };

type Callbacks = {
  onClose: () => void;
  /** 공감 · 답장으로 사랑이나 퀘스트가 바뀌었을 때 */
  onLove: (result: LoveResult, why: string) => void;
};

/** 유리병 줍기 (US-04) · 게시판에서 고민 읽기. 공감 · 답장 · 숨기기 · 신고 (US-08) */
export function BottleModal(props: Props & Callbacks) {
  const { from, onClose, onLove } = props;
  const [letter, setLetter] = useState<LetterView | null | undefined>(undefined);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reported, setReported] = useState(false);
  const replyRef = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(
    async (excludeId?: string) => {
      setLoadError(null);
      try {
        const l = from === "board" ? await getLetter(props.letterId) : await getRandomLetter(excludeId);
        setLetter(l);
        setReply(l ? drafts.reply(l.id) : "");
        setReplyError(null);
        setReported(false);
      } catch (e) {
        setLoadError(errorText(e));
        setLetter(null);
      }
    },
     
    [from, props.letterId],
  );

  useEffect(() => {
    // 창이 열릴 때 한 번 불러와요
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const like = async () => {
    if (!letter || letter.liked || letter.is_mine) return;
    try {
      const r = await likeLetter(letter.id);
      setLetter({ ...letter, liked: true, hearts: r.hearts });
      onLove(r, "공감을 눌러서");
    } catch (e) {
      toast(errorText(e));
    }
  };

  const send = async () => {
    if (!letter) return;
    if (!reply.trim()) {
      setReplyError("답장을 한 글자 이상 적어 주세요.");
      replyRef.current?.focus();
      return;
    }
    setBusy(true);
    try {
      const r = await sendReply(letter.id, reply);
      drafts.clearReply(letter.id);
      setReply("");
      toast("답장을 보냈어요");
      onLove(r, "답장을 써서");
      // 답장 목록을 다시 불러와 바로 보여 줘요
      setLetter(await getLetter(letter.id));
    } catch (e) {
      setReplyError(errorText(e, "오늘은 답장을 30통까지 쓸 수 있어요. 내일 또 써 주세요."));
    } finally {
      setBusy(false);
    }
  };

  const hide = async () => {
    if (!letter) return;
    try {
      await hideLetter(letter.id);
      toast("이 글을 숨겼어요");
      if (from === "board") props.onBack();
      else onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  const report = async () => {
    if (!letter || reported) return;
    try {
      await reportLetter(letter.id);
      setReported(true);
      toast("신고했어요. 3명이 신고하면 모두에게서 숨겨져요");
    } catch (e) {
      toast(errorText(e));
    }
  };

  const title = from === "board" ? "고민 편지" : "유리병을 주웠어요";
  const sub = from === "board" ? "게시판에 붙어 있던 고민이에요" : "누군가 바다에 띄운 고민이에요";

  return (
    <Modal title={title} sub={sub} icon={<BottleIcon />} onClose={onClose} isDirty={() => reply.trim() !== ""}>
      {letter === undefined && <p className="small">유리병을 건지고 있어요…</p>}

      {letter === null && (
        <>
          <p style={{ margin: 0, lineHeight: 1.6 }}>{loadError ?? "아직 바다에 떠다니는 유리병이 없어요. 첫 고민을 보내 보세요."}</p>
          <div className="actions">
            <button type="button" className="btn" onClick={from === "board" ? props.onBack : onClose}>
              {from === "board" ? "게시판으로 돌아가기" : "닫기"}
            </button>
          </div>
        </>
      )}

      {letter && (
        <>
          <span className="tagpill">{letter.category}</span>
          <div className="lined letter-body" style={{ minHeight: 96 }}>
            {letter.body}
          </div>
          <div className="row-between">
            <span className="small">
              From. {letter.author_nickname}
              {letter.is_mine ? " (나)" : ""}
            </span>
            <button
              type="button"
              className="btn small"
              aria-pressed={letter.liked}
              style={{ borderRadius: 999, background: letter.liked ? "var(--rose-soft)" : "var(--white)" }}
              disabled={letter.is_mine}
              onClick={like}
            >
              <HeartIcon size={18} className={letter.liked ? undefined : "a-beat"} />
              {letter.liked ? "공감했어요" : "나도 공감해요"} · {letter.hearts}
            </button>
          </div>

          <div className="field">
            <div className="flabel">답장 {letter.replies?.length ?? 0}통</div>
            {letter.replies?.length ? (
              letter.replies.map((r, i) => (
                <div key={r.id} className="reply" style={{ background: REPLY_BG[i % 4] }}>
                  {r.body}
                  <div className="who">
                    {r.author_nickname}
                    {r.is_mine ? " (나)" : ""}
                  </div>
                </div>
              ))
            ) : (
              <p className="small" style={{ margin: 0 }}>
                아직 답장이 없어요. 첫 답장을 남겨 주세요.
              </p>
            )}
          </div>

          {!letter.is_mine && (
            <>
              <div className="field">
                <label className="flabel" htmlFor="replyText">
                  따뜻한 답장 남기기
                </label>
                <textarea
                  ref={replyRef}
                  id="replyText"
                  className="lined"
                  rows={3}
                  maxLength={200}
                  placeholder={`${letter.author_nickname}님에게 한마디 건네 주세요`}
                  value={reply}
                  onChange={(e) => {
                    setReply(e.target.value);
                    setReplyError(null);
                    drafts.setReply(letter.id, e.target.value);
                  }}
                />
                <div className="row-between small">
                  <span />
                  <span>{reply.length} / 200자</span>
                </div>
                {replyError && (
                  <p className="err" role="alert">
                    {replyError}
                  </p>
                )}
              </div>
              <div className="row-between">
                <span className="small">불편한 글이면 내 화면에서 숨기거나 신고할 수 있어요.</span>
                <span style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="btn small" onClick={hide}>
                    이 글 숨기기
                  </button>
                  <button type="button" className="btn small" onClick={report} disabled={reported}>
                    {reported ? "신고했어요" : "신고하기"}
                  </button>
                </span>
              </div>
            </>
          )}

          <div className="actions">
            <button type="button" className="btn" onClick={from === "board" ? props.onBack : () => load(letter.id)}>
              {from === "board" ? "게시판으로 돌아가기" : "다른 유리병 줍기"}
            </button>
            {!letter.is_mine && (
              <button type="button" className="btn primary" onClick={send} disabled={busy}>
                {busy ? "보내는 중…" : "답장 보내기"} <span className="plus">+5 사랑</span>
              </button>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useSession } from "@/shared/session";
import { HeartIcon, Modal, toast } from "@/shared/ui";
import type { ILoveResult } from "@/shared/supabase";
import { letterErrorText, getLetter, getRandomLetter, hideLetter, likeLetter, reportLetter, sendReply } from "./api";
import { drafts } from "./drafts";
import { BottleIcon } from "./icons";
import type { ILetterView } from "./types";

const REPLY_BACKGROUNDS = ["#FFF1B8", "#CFE3FA", "#D6F0E4", "#F7CDD7"];
const REPLY_MAX_LENGTH = 200;
const EMPTY_REPLY_MESSAGE = "답장을 한 글자 이상 적어 주세요.";
const REPLY_DAILY_LIMIT_MESSAGE = "오늘은 답장을 30통까지 쓸 수 있어요. 내일 또 써 주세요.";

type TBottleModalProps =
  | { from: "beach"; letterId?: undefined; onBack?: undefined }
  | { from: "board"; letterId: string; onBack: () => void };

interface IBottleModalCallbacks {
  onClose: () => void;
  onLove: (result: ILoveResult, reason: string) => void;
}

export function BottleModal(props: TBottleModalProps & IBottleModalCallbacks) {
  const { from, onClose, onLove } = props;
  const [letter, setLetter] = useState<ILetterView | null | undefined>(undefined);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reply, setReply] = useState<string>("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isReported, setIsReported] = useState<boolean>(false);
  const replyRef = useRef<HTMLTextAreaElement>(null);
  const { isGuest, requestLogin } = useSession();

  const loadLetter = useCallback(
    async (excludeId?: string) => {
      setLoadError(null);
      try {
        const loadedLetter = from === "board" ? await getLetter(props.letterId, isGuest) : await getRandomLetter(excludeId);
        setLetter(loadedLetter);
        setReply(loadedLetter ? drafts.reply(loadedLetter.id) : "");
        setReplyError(null);
        setIsReported(false);
      } catch (error) {
        setLoadError(letterErrorText(error));
        setLetter(null);
      }
    },
    [from, props.letterId, isGuest],
  );

  const handleLikeClick = async () => {
    if (!letter || letter.is_liked || letter.is_mine) return;
    if (isGuest) return requestLogin("공감하려면");
    try {
      const likeResult = await likeLetter(letter.id);
      setLetter({ ...letter, is_liked: true, hearts: likeResult.hearts });
      onLove(likeResult, "공감을 눌러서");
    } catch (error) {
      toast(letterErrorText(error));
    }
  };

  const handleReplyChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (!letter) return;
    setReply(event.target.value);
    setReplyError(null);
    drafts.setReply(letter.id, event.target.value);
  };

  const handleSendClick = async () => {
    if (!letter) return;
    if (isGuest) return requestLogin("답장을 보내려면");
    if (!reply.trim()) {
      setReplyError(EMPTY_REPLY_MESSAGE);
      replyRef.current?.focus();
      return;
    }
    setIsSending(true);
    try {
      const replyResult = await sendReply(letter.id, reply);
      drafts.clearReply(letter.id);
      setReply("");
      toast("답장을 보냈어요");
      onLove(replyResult, "답장을 써서");
      setLetter(await getLetter(letter.id));
    } catch (error) {
      setReplyError(letterErrorText(error, REPLY_DAILY_LIMIT_MESSAGE));
    } finally {
      setIsSending(false);
    }
  };

  const handleHideClick = async () => {
    if (!letter) return;
    if (isGuest) return requestLogin("글을 숨기려면");
    try {
      await hideLetter(letter.id);
      toast("이 글을 숨겼어요");
      if (from === "board") {
        props.onBack();
        return;
      }
      onClose();
    } catch (error) {
      toast(letterErrorText(error));
    }
  };

  const handleReportClick = async () => {
    if (!letter || isReported) return;
    if (isGuest) return requestLogin("신고하려면");
    try {
      await reportLetter(letter.id);
      setIsReported(true);
      toast("신고했어요. 3명이 신고하면 모두에게서 숨겨져요");
    } catch (error) {
      toast(letterErrorText(error));
    }
  };

  const title = from === "board" ? "고민 편지" : "유리병을 주웠어요";
  const sub = from === "board" ? "게시판에 붙어 있던 고민이에요" : "누군가 바다에 띄운 고민이에요";

  useEffect(
    function loadLetterOnOpen() {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadLetter();
    },
    [loadLetter],
  );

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
              aria-pressed={letter.is_liked}
              style={{ borderRadius: 999, background: letter.is_liked ? "var(--rose-soft)" : "var(--white)" }}
              disabled={letter.is_mine}
              onClick={handleLikeClick}
            >
              <HeartIcon size={18} className={letter.is_liked ? undefined : "a-beat"} />
              {letter.is_liked ? "공감했어요" : "나도 공감해요"} · {letter.hearts}
            </button>
          </div>

          <div className="field">
            <div className="flabel">답장 {letter.replies?.length ?? 0}통</div>
            {letter.replies?.length ? (
              letter.replies.map((letterReply, index) => (
                <div key={letterReply.id} className="reply" style={{ background: REPLY_BACKGROUNDS[index % REPLY_BACKGROUNDS.length] }}>
                  {letterReply.body}
                  <div className="who">
                    {letterReply.author_nickname}
                    {letterReply.is_mine ? " (나)" : ""}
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
                  maxLength={REPLY_MAX_LENGTH}
                  placeholder={`${letter.author_nickname}님에게 한마디 건네 주세요`}
                  value={reply}
                  onChange={handleReplyChange}
                />
                <div className="row-between small">
                  <span />
                  <span>
                    {reply.length} / {REPLY_MAX_LENGTH}자
                  </span>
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
                  <button type="button" className="btn small" onClick={handleHideClick}>
                    이 글 숨기기
                  </button>
                  <button type="button" className="btn small" onClick={handleReportClick} disabled={isReported}>
                    {isReported ? "신고했어요" : "신고하기"}
                  </button>
                </span>
              </div>
            </>
          )}

          <div className="actions">
            <button type="button" className="btn" onClick={from === "board" ? props.onBack : () => loadLetter(letter.id)}>
              {from === "board" ? "게시판으로 돌아가기" : "다른 유리병 줍기"}
            </button>
            {!letter.is_mine && (
              <button type="button" className="btn primary" onClick={handleSendClick} disabled={isSending}>
                {isSending ? "보내는 중…" : "답장 보내기"} <span className="plus">+5 사랑</span>
              </button>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}

"use client";

import { useState, type ChangeEvent } from "react";
import { useSession } from "@/shared/session";
import { Modal, toast } from "@/shared/ui";
import type { ILoveResult } from "@/shared/supabase";
import {
  adminDeleteWish,
  DAILY_WISHES,
  EMPTY_WISH_MESSAGE,
  hangWish,
  MAX_WISH_LENGTH,
  reportWish,
  treeStage,
  WISH_COLORS,
  wishErrorText,
  type IWishBoard,
} from "./wishes";

const TreeIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21v-5" />
    <ellipse cx="12" cy="10" rx="8" ry="7" fill="#7DBB6A" />
    <circle cx="9" cy="9" r="1.4" fill="#E8607A" />
    <circle cx="14" cy="12" r="1.4" fill="#F2B640" />
    <circle cx="13" cy="7" r="1.4" fill="#6C8FD9" />
  </svg>
);

interface IWishModalProps {
  board: IWishBoard;
  isAdmin: boolean;
  onHung: (result: ILoveResult) => void;
  onChanged: () => void;
  onClose: () => void;
}

export function WishModal({ board, isAdmin, onHung, onChanged, onClose }: IWishModalProps) {
  const [body, setBody] = useState<string>("");
  const [color, setColor] = useState<string>(WISH_COLORS[0]);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const { isGuest, requestLogin } = useSession();
  const stage = treeStage(board.total);
  const remainingToday = Math.max(0, DAILY_WISHES - board.today_mine);
  const recentWishes = [...board.wishes].reverse();
  const growthHint = stage.wishesUntilNextStage ? ` · 소원 ${stage.wishesUntilNextStage}개가 더 걸리면 트리가 자라요` : "";

  const handleBodyChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setBody(event.target.value);
    setErrorMessage("");
  };

  const handleHangClick = async () => {
    if (isGuest) return requestLogin("소원을 걸려면");
    const trimmedBody = body.trim();
    if (!trimmedBody) {
      setErrorMessage(EMPTY_WISH_MESSAGE);
      return;
    }
    setIsBusy(true);
    setErrorMessage("");
    try {
      const result = await hangWish(trimmedBody, color);
      setBody("");
      onHung(result);
    } catch (error) {
      setErrorMessage(wishErrorText(error));
    } finally {
      setIsBusy(false);
    }
  };

  const runWishAction = async (request: () => Promise<unknown>, successMessage: string) => {
    if (isGuest) return requestLogin("신고하려면");
    try {
      await request();
      toast(successMessage);
      onChanged();
    } catch (error) {
      toast(wishErrorText(error));
    }
  };

  return (
    <Modal title="소원 트리" sub={`${stage.name} · 모두의 소원 ${board.total}개${growthHint}`} icon={<TreeIcon />} isDirty={() => body.trim().length > 0} onClose={onClose}>
      <div className="field">
        <label className="flabel" htmlFor="wishBody">
          소원 적기 <span className="small">(오늘 {remainingToday}개 더 걸 수 있어요)</span>
        </label>
        <textarea
          id="wishBody"
          className="lined"
          rows={2}
          maxLength={MAX_WISH_LENGTH}
          placeholder={`모두가 볼 수 있어요. ${MAX_WISH_LENGTH}자 안에서 마음을 담아 적어 주세요`}
          value={body}
          onChange={handleBodyChange}
        />
        <div className="row-between small">
          <span>쓴 순간의 닉네임과 함께 걸려요</span>
          <span>
            {body.length} / {MAX_WISH_LENGTH}자
          </span>
        </div>
      </div>
      <div className="field">
        <div className="flabel">장식 색</div>
        <div className="chips">
          {WISH_COLORS.map((wishColor) => (
            <button
              key={wishColor}
              type="button"
              className={`swatch${wishColor === color ? " on" : ""}`}
              style={{ background: wishColor }}
              aria-label={`장식 색 ${wishColor}`}
              aria-pressed={wishColor === color}
              onClick={() => setColor(wishColor)}
            />
          ))}
        </div>
      </div>
      {errorMessage && <p className="err">{errorMessage}</p>}
      <div className="actions">
        <button type="button" className="btn primary" disabled={isBusy || remainingToday === 0} onClick={handleHangClick}>
          트리에 소원 걸기 <span className="plus">+1 사랑</span>
        </button>
      </div>

      <div className="flabel">모두의 소원 (최근 순)</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 280, overflow: "auto" }}>
        {recentWishes.length === 0 && <p className="small" style={{ margin: 0 }}>아직 걸린 소원이 없어요. 첫 소원을 걸어 주세요!</p>}
        {recentWishes.map((wish) => (
          <div key={wish.id} className="reply" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <span style={{ flex: "none", width: 14, height: 14, marginTop: 4, borderRadius: "50%", background: wish.color, border: "2px solid var(--ink)" }} />
            <span style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>
              <b className="who">{wish.author_nickname}</b> {wish.body}
            </span>
            {!wish.is_mine && !wish.is_reported && (
              <button type="button" className="btn small" onClick={() => runWishAction(() => reportWish(wish.id), "신고했어요. 3명이 신고하면 모두에게서 숨겨요")}>
                신고
              </button>
            )}
            {isAdmin && (
              <button type="button" className="btn small" onClick={() => runWishAction(() => adminDeleteWish(wish.id), "소원을 내렸어요")}>
                내리기
              </button>
            )}
          </div>
        ))}
      </div>
    </Modal>
  );
}

"use client";

import { useState } from "react";
import { Modal } from "@/shared/ui/Modal";
import type { LoveResult } from "@/shared/supabase/rpc";
import { toast } from "@/shared/ui/toast";
import { adminDeleteWish, DAILY_WISHES, hangWish, reportWish, treeStage, WISH_COLORS, wishError, type WishBoard } from "./wishes";

const TreeIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21v-5" />
    <ellipse cx="12" cy="10" rx="8" ry="7" fill="#7DBB6A" />
    <circle cx="9" cy="9" r="1.4" fill="#E8607A" />
    <circle cx="14" cy="12" r="1.4" fill="#F2B640" />
    <circle cx="13" cy="7" r="1.4" fill="#6C8FD9" />
  </svg>
);

type Props = {
  board: WishBoard;
  isAdmin: boolean;
  /** 소원을 건 뒤 (사랑 효과 · 다른 사람에게 알리기 · 다시 불러오기) */
  onHung: (r: LoveResult) => void;
  onChanged: () => void;
  onClose: () => void;
};

/** 소원 트리 창: 소원을 적어 장식으로 걸고, 모두의 소원을 읽어요 */
export function WishModal({ board, isAdmin, onHung, onChanged, onClose }: Props) {
  const [body, setBody] = useState("");
  const [color, setColor] = useState<string>(WISH_COLORS[0]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const st = treeStage(board.total);
  const left = Math.max(0, DAILY_WISHES - board.today_mine);
  const list = [...board.wishes].reverse();

  const hang = async () => {
    const v = body.trim();
    if (!v) return setErr("소원을 한 글자 이상 적어 주세요.");
    setBusy(true);
    setErr("");
    try {
      const r = await hangWish(v, color);
      setBody("");
      onHung(r);
    } catch (e) {
      setErr(wishError(e));
    } finally {
      setBusy(false);
    }
  };

  const act = async (fn: () => Promise<unknown>, done: string) => {
    try {
      await fn();
      toast(done);
      onChanged();
    } catch (e) {
      toast(wishError(e));
    }
  };

  return (
    <Modal title="소원 트리" sub={`${st.name} · 모두의 소원 ${board.total}개${st.left ? ` · 소원 ${st.left}개가 더 걸리면 트리가 자라요` : ""}`} icon={<TreeIcon />} isDirty={() => body.trim().length > 0} onClose={onClose}>
      <div className="field">
        <label className="flabel" htmlFor="wishBody">
          소원 적기 <span className="small">(오늘 {left}개 더 걸 수 있어요)</span>
        </label>
        <textarea
          id="wishBody"
          className="lined"
          rows={2}
          maxLength={60}
          placeholder="모두가 볼 수 있어요. 60자 안에서 마음을 담아 적어 주세요"
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setErr("");
          }}
        />
        <div className="row-between small">
          <span>쓴 순간의 닉네임과 함께 걸려요</span>
          <span>{body.length} / 60자</span>
        </div>
      </div>
      <div className="field">
        <div className="flabel">장식 색</div>
        <div className="chips">
          {WISH_COLORS.map((c) => (
            <button key={c} type="button" className={`swatch${c === color ? " on" : ""}`} style={{ background: c }} aria-label={`장식 색 ${c}`} aria-pressed={c === color} onClick={() => setColor(c)} />
          ))}
        </div>
      </div>
      {err && <p className="err">{err}</p>}
      <div className="actions">
        <button type="button" className="btn primary" disabled={busy || left === 0} onClick={hang}>
          트리에 소원 걸기 <span className="plus">+1 사랑</span>
        </button>
      </div>

      <div className="flabel">모두의 소원 (최근 순)</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 280, overflow: "auto" }}>
        {list.length === 0 && <p className="small" style={{ margin: 0 }}>아직 걸린 소원이 없어요. 첫 소원을 걸어 주세요!</p>}
        {list.map((w) => (
          <div key={w.id} className="reply" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <span style={{ flex: "none", width: 14, height: 14, marginTop: 4, borderRadius: "50%", background: w.color, border: "2px solid var(--ink)" }} />
            <span style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>
              <b className="who">{w.author_nickname}</b> {w.body}
            </span>
            {!w.is_mine && !w.reported && (
              <button type="button" className="btn small" onClick={() => act(() => reportWish(w.id), "신고했어요. 3명이 신고하면 모두에게서 숨겨요")}>
                신고
              </button>
            )}
            {isAdmin && (
              <button type="button" className="btn small" onClick={() => act(() => adminDeleteWish(w.id), "소원을 내렸어요")}>
                내리기
              </button>
            )}
          </div>
        ))}
      </div>
    </Modal>
  );
}

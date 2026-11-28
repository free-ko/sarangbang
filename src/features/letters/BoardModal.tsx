"use client";

import { useCallback, useEffect, useState } from "react";
import { Modal } from "@/shared/ui/Modal";
import { HeartIcon } from "@/shared/ui/icons";
import { toast } from "@/shared/ui/toast";
import { errorText, getFeed, unhideAll } from "./api";
import { CARD_BG, CATEGORIES, type Category, type FeedSort, type LetterView } from "./types";

const PAGE = 30;
const ROT = [-1.5, 1, -0.5, 1.5, -1, 0.5];

type Props = {
  onClose: () => void;
  onOpen: (letterId: string) => void;
};

// 창을 다시 열어도 마지막에 고른 필터 · 정렬을 기억해요
let lastFilter: Category | null = null;
let lastSort: FeedSort = "hearts";

/** 사랑방 게시판 (US-10): 분류 필터, 정렬, 더 불러오기, 숨긴 글 다시 보기 */
export function BoardModal({ onClose, onOpen }: Props) {
  const [filter, setFilter] = useState<Category | null>(lastFilter);
  const [sort, setSort] = useState<FeedSort>(lastSort);
  const [list, setList] = useState<LetterView[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (f: Category | null, s: FeedSort, offset: number) => {
    try {
      const page = await getFeed(f, s, PAGE, offset);
      setList((prev) => (offset === 0 ? page : [...(prev ?? []), ...page]));
      setHasMore(page.length === PAGE);
      setError(null);
    } catch (e) {
      setError(errorText(e));
    }
  }, []);

  useEffect(() => {
    lastFilter = filter;
    lastSort = sort;
    // 필터 · 정렬이 바뀌면 처음부터 다시 불러와요
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(filter, sort, 0);
  }, [filter, sort, load]);

  return (
    <Modal title="사랑방 게시판" sub="마을 사람들이 남긴 고민이에요. 눌러서 읽고 답장해 보세요." wide onClose={onClose}>
      <div className="row-between">
        <div className="chips">
          {[null, ...CATEGORIES].map((c) => (
            <button key={c ?? "전체"} type="button" className={`chip${c === filter ? " on" : ""}`} aria-pressed={c === filter} onClick={() => setFilter(c)}>
              {c ?? "전체"}
            </button>
          ))}
        </div>
        <label className="flabel" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          정렬
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as FeedSort)}
            style={{ height: 44, padding: "0 10px", background: "var(--white)", border: "2.5px solid var(--ink)", borderRadius: 12, fontFamily: "inherit", fontSize: 14, color: "var(--ink)" }}
          >
            <option value="hearts">공감 많은 순</option>
            <option value="new">최근 올린 순</option>
            <option value="need">답장이 필요한 순</option>
          </select>
        </label>
      </div>

      {error && <p className="err">{error}</p>}
      {!list && !error && <p className="small">게시판을 불러오고 있어요…</p>}
      {list && (
        <div className="board-grid" style={{ padding: 4 }}>
          {list.length === 0 ? (
            <p className="small">이 종류의 고민은 아직 없어요.</p>
          ) : (
            list.map((l, i) => (
              <button
                key={l.id}
                type="button"
                className="note-card"
                style={{ background: CARD_BG[l.category] ?? "#FFFFFF", transform: `rotate(${ROT[i % 6]}deg)` }}
                onClick={() => onOpen(l.id)}
              >
                <span className="row-between">
                  <span className="tagpill">{l.category}</span>
                  {l.is_mine && (
                    <span className="lvtag" style={{ background: "var(--rose)" }}>
                      내 편지
                    </span>
                  )}
                </span>
                <span className="txt">{l.body}</span>
                <span className="row-between small" style={{ marginTop: "auto", color: "var(--ink-soft)" }}>
                  <span>{l.author_nickname}</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <HeartIcon size={14} />
                    {l.hearts} · 답장 {l.reply_count}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      )}

      <div className="row-between">
        <button
          type="button"
          className="btn small"
          onClick={async () => {
            try {
              await unhideAll();
              toast("숨긴 글을 다시 보여 줄게요");
              load(filter, sort, 0);
            } catch (e) {
              toast(errorText(e));
            }
          }}
        >
          숨긴 글 다시 보기
        </button>
        {hasMore && (
          <button type="button" className="btn small" onClick={() => load(filter, sort, list?.length ?? 0)}>
            더 불러오기
          </button>
        )}
      </div>
    </Modal>
  );
}

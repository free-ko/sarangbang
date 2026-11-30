"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { useSession } from "@/shared/session";
import { HeartIcon, Modal, toast } from "@/shared/ui";
import { letterErrorText, getFeed, unhideAll } from "./api";
import { CARD_BG, CATEGORIES, type TCategory, type TFeedSort, type ILetterView } from "./types";

const BOARD_PAGE_SIZE = 30;
const CARD_ROTATIONS_DEG = [-1.5, 1, -0.5, 1.5, -1, 0.5];
const ALL_CATEGORY_LABEL = "전체";

interface IBoardModalProps {
  onClose: () => void;
  onOpen: (letterId: string) => void;
}

interface ILoadFeedParams {
  category: TCategory | null;
  sort: TFeedSort;
  offset: number;
}

let rememberedFilter: TCategory | null = null;
let rememberedSort: TFeedSort = "hearts";

export function BoardModal({ onClose, onOpen }: IBoardModalProps) {
  const [filter, setFilter] = useState<TCategory | null>(rememberedFilter);
  const [sort, setSort] = useState<TFeedSort>(rememberedSort);
  const [letters, setLetters] = useState<ILetterView[] | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { isGuest, requestLogin } = useSession();

  const loadFeed = useCallback(async ({ category, sort: nextSort, offset }: ILoadFeedParams) => {
    try {
      const page = await getFeed({ category, sort: nextSort, offset, isGuest, limit: BOARD_PAGE_SIZE });
      setLetters((previousLetters) => (offset === 0 ? page : [...(previousLetters ?? []), ...page]));
      setHasMore(page.length === BOARD_PAGE_SIZE);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(letterErrorText(error));
    }
  }, [isGuest]);

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSort(event.target.value as TFeedSort);
  };

  const handleUnhideAllClick = async () => {
    if (isGuest) return requestLogin("숨긴 글을 다시 보려면");
    try {
      await unhideAll();
      toast("숨긴 글을 다시 보여 줄게요");
      loadFeed({ category: filter, sort, offset: 0 });
    } catch (error) {
      toast(letterErrorText(error));
    }
  };

  const handleLoadMoreClick = () => {
    loadFeed({ category: filter, sort, offset: letters?.length ?? 0 });
  };

  useEffect(
    function reloadWhenFilterOrSortChanges() {
      rememberedFilter = filter;
      rememberedSort = sort;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadFeed({ category: filter, sort, offset: 0 });
    },
    [filter, sort, loadFeed],
  );

  return (
    <Modal title="사랑방 게시판" sub="마을 사람들이 남긴 고민이에요. 눌러서 읽고 답장해 보세요." isWide onClose={onClose}>
      <div className="row-between">
        <div className="chips">
          {[null, ...CATEGORIES].map((category) => (
            <button
              key={category ?? ALL_CATEGORY_LABEL}
              type="button"
              className={`chip${category === filter ? " on" : ""}`}
              aria-pressed={category === filter}
              onClick={() => setFilter(category)}
            >
              {category ?? ALL_CATEGORY_LABEL}
            </button>
          ))}
        </div>
        <label className="flabel" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          정렬
          <select
            value={sort}
            onChange={handleSortChange}
            style={{ height: 44, padding: "0 10px", background: "var(--white)", border: "2.5px solid var(--ink)", borderRadius: 12, fontFamily: "inherit", fontSize: 14, color: "var(--ink)" }}
          >
            <option value="hearts">공감 많은 순</option>
            <option value="new">최근 올린 순</option>
            <option value="need">답장이 필요한 순</option>
          </select>
        </label>
      </div>

      {errorMessage && <p className="err">{errorMessage}</p>}
      {!letters && !errorMessage && <p className="small">게시판을 불러오고 있어요…</p>}
      {letters && (
        <div className="board-grid" style={{ padding: 4 }}>
          {letters.length === 0 ? (
            <p className="small">이 종류의 고민은 아직 없어요.</p>
          ) : (
            letters.map((letter, index) => (
              <button
                key={letter.id}
                type="button"
                className="note-card"
                style={{ background: CARD_BG[letter.category] ?? "#FFFFFF", transform: `rotate(${CARD_ROTATIONS_DEG[index % CARD_ROTATIONS_DEG.length]}deg)` }}
                onClick={() => onOpen(letter.id)}
              >
                <span className="row-between">
                  <span className="tagpill">{letter.category}</span>
                  {letter.is_mine && (
                    <span className="lvtag" style={{ background: "var(--rose)" }}>
                      내 편지
                    </span>
                  )}
                </span>
                <span className="txt">{letter.body}</span>
                <span className="row-between small" style={{ marginTop: "auto", color: "var(--ink-soft)" }}>
                  <span>{letter.author_nickname}</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <HeartIcon size={14} />
                    {letter.hearts} · 답장 {letter.reply_count}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      )}

      <div className="row-between">
        <button type="button" className="btn small" onClick={handleUnhideAllClick}>
          숨긴 글 다시 보기
        </button>
        {hasMore && (
          <button type="button" className="btn small" onClick={handleLoadMoreClick}>
            더 불러오기
          </button>
        )}
      </div>
    </Modal>
  );
}

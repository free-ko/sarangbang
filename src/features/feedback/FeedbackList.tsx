"use client";

import { useCallback, useEffect, useState } from "react";
import { HeartIcon, toast } from "@/shared/ui";
import { FEEDBACK_PAGE_SIZE, feedbackErrorText, getFeedback, unhideFeedbackAll, type IFeedbackView, type TFeedbackTab } from "./api";
import { FEEDBACK_TABS, StatusPill } from "./FeedbackParts";

// [정책]: 창을 닫았다 열어도 마지막으로 본 탭을 다시 보여 줘요.
let lastTab: TFeedbackTab = "all";

interface IFeedbackListProps {
  onWrite: () => void;
  onOpen: (postId: string) => void;
}

export function FeedbackList({ onWrite, onOpen }: IFeedbackListProps) {
  const [tab, setTab] = useState<TFeedbackTab>(lastTab);
  const [posts, setPosts] = useState<IFeedbackView[] | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (nextTab: TFeedbackTab, offset: number) => {
    try {
      const page = await getFeedback({ tab: nextTab, offset });
      setPosts((previousPosts) => (offset === 0 ? page : [...(previousPosts ?? []), ...page]));
      setHasMore(page.length === FEEDBACK_PAGE_SIZE);
      setError(null);
    } catch (loadError) {
      setError(feedbackErrorText(loadError));
    }
  }, []);

  const handleUnhideAll = async () => {
    try {
      await unhideFeedbackAll();
      toast("숨긴 의견을 다시 보여 줄게요");
      void load(tab, 0);
    } catch (unhideError) {
      toast(feedbackErrorText(unhideError));
    }
  };

  useEffect(
    function reloadOnTabChange() {
      lastTab = tab;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void load(tab, 0);
    },
    [tab, load],
  );

  return (
    <>
      <div className="row-between">
        <div className="chips">
          {FEEDBACK_TABS.map(({ tab: tabId, label }) => (
            <button key={tabId} type="button" className={`chip${tabId === tab ? " on" : ""}`} aria-pressed={tabId === tab} onClick={() => setTab(tabId)}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="btn primary small" onClick={onWrite}>
          의견 쓰기
        </button>
      </div>
      {error && <p className="err">{error}</p>}
      {!posts && !error && <p className="small">의견을 불러오고 있어요…</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {posts?.length === 0 && (
          <p className="small" style={{ margin: 0 }}>
            아직 이 탭에 올라온 의견이 없어요.
          </p>
        )}
        {posts?.map((post) => (
          <button key={post.id} type="button" className="fb-row" onClick={() => onOpen(post.id)}>
            <span className="fb-meta">
              <span className="tagpill" style={{ padding: "2px 8px" }}>
                {post.category}
              </span>
              {post.is_hot && <span className="hot">HOT</span>}
              <StatusPill status={post.status} />
              {post.is_mine && (
                <span className="lvtag" style={{ background: "var(--rose)" }}>
                  내 글
                </span>
              )}
            </span>
            <span className="fb-title">{post.title}</span>
            <span className="fb-first">{post.body.split("\n")[0]}</span>
            <span className="small" style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <HeartIcon size={14} />
              {post.likes} · 댓글 {post.comment_count} · 익명
            </span>
          </button>
        ))}
      </div>
      <div className="row-between">
        <button type="button" className="btn small" onClick={handleUnhideAll}>
          숨긴 글 다시 보기
        </button>
        {hasMore && (
          <button type="button" className="btn small" onClick={() => void load(tab, posts?.length ?? 0)}>
            더 불러오기
          </button>
        )}
      </div>
    </>
  );
}

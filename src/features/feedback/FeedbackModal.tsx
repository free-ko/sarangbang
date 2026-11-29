"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HeartIcon, Modal, toast } from "@/shared/ui";
import {
  FB_CATS,
  FB_STATUS,
  commentFeedback,
  createFeedback,
  deleteFeedback,
  deleteFeedbackComment,
  fbErrorText,
  getFeedback,
  getFeedbackPost,
  hideFeedback,
  likeFeedback,
  reportFeedback,
  setFeedbackStatus,
  unhideFeedbackAll,
  type TFeedbackCategory,
  type TFeedbackStatus,
  type TFeedbackTab,
  type IFeedbackView,
} from "./api";

const PAGE = 20;
const TABS: { tab: TFeedbackTab; label: string }[] = [
  { tab: "all", label: "전체" },
  { tab: "hot", label: "HOT" },
  ...FB_CATS.map((c) => ({ tab: c, label: c })),
];

function FeedbackIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h16v11H9l-5 4z" fill="#CFE3FA" />
      <path d="M8 9h8M8 12h5" />
    </svg>
  );
}

const StatusPill = ({ status }: { status: TFeedbackStatus }) => (
  <span className="status" style={{ background: FB_STATUS[status] }}>
    {status}
  </span>
);

const selectStyle = { height: 44, padding: "0 10px", background: "var(--white)", border: "2.5px solid var(--ink)", borderRadius: 12, fontFamily: "inherit", fontSize: 14, color: "var(--ink)" };

type TFeedbackView = { kind: "list" } | { kind: "write" } | { kind: "post"; id: string };

let lastTab: TFeedbackTab = "all";

/** 의견 게시판 (US-20 · US-21). 목록 · 글쓰기 · 글 보기를 한 창에서 오가요 */
export function FeedbackModal({ isAdmin, onClose }: { isAdmin: boolean; onClose: () => void }) {
  const [view, setView] = useState<TFeedbackView>({ kind: "list" });
  const dirty = useRef(false);

  return (
    <Modal
      title={view.kind === "write" ? "의견 쓰기" : "의견 게시판"}
      sub={view.kind === "write" ? "글쓴이는 “익명”으로만 보여요" : view.kind === "list" ? "사랑방을 더 좋게 만들 의견을 익명으로 남겨 주세요" : undefined}
      icon={<FeedbackIcon />}
      wide={view.kind !== "write"}
      onClose={onClose}
      isDirty={() => dirty.current}
    >
      {view.kind === "list" && <FeedbackList onWrite={() => setView({ kind: "write" })} onOpen={(id) => setView({ kind: "post", id })} />}
      {view.kind === "write" && (
        <FeedbackWrite
          dirtyRef={dirty}
          onBack={() => setView({ kind: "list" })}
          onDone={(id) => {
            dirty.current = false;
            setView({ kind: "post", id });
          }}
        />
      )}
      {view.kind === "post" && <FeedbackPost id={view.id} isAdmin={isAdmin} dirtyRef={dirty} onBack={() => setView({ kind: "list" })} />}
    </Modal>
  );
}

function FeedbackList({ onWrite, onOpen }: { onWrite: () => void; onOpen: (id: string) => void }) {
  const [tab, setTab] = useState<TFeedbackTab>(lastTab);
  const [list, setList] = useState<IFeedbackView[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (t: TFeedbackTab, offset: number) => {
    try {
      const page = await getFeedback(t, PAGE, offset);
      setList((prev) => (offset === 0 ? page : [...(prev ?? []), ...page]));
      setHasMore(page.length === PAGE);
      setError(null);
    } catch (e) {
      setError(fbErrorText(e));
    }
  }, []);

  useEffect(() => {
    lastTab = tab;
    // 탭이 바뀌면 처음부터 다시 불러와요
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(tab, 0);
  }, [tab, load]);

  return (
    <>
      <div className="row-between">
        <div className="chips">
          {TABS.map(({ tab: t, label }) => (
            <button key={t} type="button" className={`chip${t === tab ? " on" : ""}`} aria-pressed={t === tab} onClick={() => setTab(t)}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="btn primary small" onClick={onWrite}>
          의견 쓰기
        </button>
      </div>
      {error && <p className="err">{error}</p>}
      {!list && !error && <p className="small">의견을 불러오고 있어요…</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {list?.length === 0 && (
          <p className="small" style={{ margin: 0 }}>
            아직 이 탭에 올라온 의견이 없어요.
          </p>
        )}
        {list?.map((x) => (
          <button key={x.id} type="button" className="fb-row" onClick={() => onOpen(x.id)}>
            <span className="fb-meta">
              <span className="tagpill" style={{ padding: "2px 8px" }}>
                {x.category}
              </span>
              {x.hot && <span className="hot">HOT</span>}
              <StatusPill status={x.status} />
              {x.is_mine && (
                <span className="lvtag" style={{ background: "var(--rose)" }}>
                  내 글
                </span>
              )}
            </span>
            <span className="fb-title">{x.title}</span>
            <span className="fb-first">{x.body.split("\n")[0]}</span>
            <span className="small" style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <HeartIcon size={14} />
              {x.likes} · 댓글 {x.comment_count} · 익명
            </span>
          </button>
        ))}
      </div>
      <div className="row-between">
        <button
          type="button"
          className="btn small"
          onClick={async () => {
            try {
              await unhideFeedbackAll();
              toast("숨긴 의견을 다시 보여 줄게요");
              load(tab, 0);
            } catch (e) {
              toast(fbErrorText(e));
            }
          }}
        >
          숨긴 글 다시 보기
        </button>
        {hasMore && (
          <button type="button" className="btn small" onClick={() => load(tab, list?.length ?? 0)}>
            더 불러오기
          </button>
        )}
      </div>
    </>
  );
}

function FeedbackWrite({ dirtyRef, onBack, onDone }: { dirtyRef: React.RefObject<boolean>; onBack: () => void; onDone: (id: string) => void }) {
  const [category, setCategory] = useState<TFeedbackCategory>(FB_CATS[0]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    dirtyRef.current = title.trim() !== "" || body.trim() !== "";
  }, [title, body, dirtyRef]);

  const submit = async () => {
    if (!title.trim()) {
      setError("제목을 적어 주세요.");
      titleRef.current?.focus();
      return;
    }
    if (!body.trim()) {
      setError("내용을 적어 주세요.");
      bodyRef.current?.focus();
      return;
    }
    setBusy(true);
    try {
      const { post_id } = await createFeedback(category, title, body);
      toast("의견을 올렸어요");
      onDone(post_id);
    } catch (e) {
      setError(fbErrorText(e));
      setBusy(false);
    }
  };

  return (
    <>
      <div className="field">
        <div className="flabel">어떤 의견인가요?</div>
        <div className="chips">
          {FB_CATS.map((c) => (
            <button key={c} type="button" className={`chip${c === category ? " on" : ""}`} aria-pressed={c === category} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <label className="flabel" htmlFor="fbTitle">
          제목
        </label>
        <input
          ref={titleRef}
          id="fbTitle"
          className="fb-input"
          type="text"
          maxLength={40}
          autoComplete="off"
          placeholder="한 줄로 적어 주세요"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError(null);
          }}
        />
      </div>
      <div className="field">
        <label className="flabel" htmlFor="fbBody">
          내용
        </label>
        <textarea
          ref={bodyRef}
          id="fbBody"
          className="lined"
          rows={6}
          maxLength={1000}
          placeholder="불편했던 점, 바라는 점, 좋았던 점을 편하게 적어 주세요"
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setError(null);
          }}
        />
        <div className="row-between small">
          <span>익명으로 올라가요</span>
          <span>{body.length} / 1000자</span>
        </div>
      </div>
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="button" className="btn" onClick={onBack}>
          목록으로
        </button>
        <button type="button" className="btn primary" onClick={submit} disabled={busy}>
          {busy ? "올리는 중…" : "올리기"}
        </button>
      </div>
    </>
  );
}

function FeedbackPost({ id, isAdmin, dirtyRef, onBack }: { id: string; isAdmin: boolean; dirtyRef: React.RefObject<boolean>; onBack: () => void }) {
  const [post, setPost] = useState<IFeedbackView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);
  const [reported, setReported] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getFeedbackPost(id)
      .then(setPost)
      .catch((e) => setError(fbErrorText(e)));
  }, [id]);

  useEffect(() => {
    dirtyRef.current = comment.trim() !== "";
  }, [comment, dirtyRef]);

  if (error) {
    return (
      <>
        <p className="err">{error}</p>
        <div className="actions">
          <button type="button" className="btn" onClick={onBack}>
            목록으로
          </button>
        </div>
      </>
    );
  }
  if (!post) return <p className="small">의견을 여는 중이에요…</p>;

  const myLabel = isAdmin ? "운영자" : post.is_mine ? "글쓴이" : "익명";

  const like = async () => {
    if (post.liked || post.is_mine) return;
    try {
      const r = await likeFeedback(post.id);
      if (r.hot && !post.hot) toast("공감 5개가 모여 HOT 의견이 됐어요");
      setPost({ ...post, liked: true, likes: r.likes, hot: r.hot });
    } catch (e) {
      toast(fbErrorText(e));
    }
  };

  const send = async () => {
    if (!comment.trim()) {
      setCommentError("댓글을 한 글자 이상 적어 주세요.");
      return;
    }
    setBusy(true);
    try {
      setPost(await commentFeedback(post.id, comment));
      setComment("");
      setCommentError(null);
    } catch (e) {
      setCommentError(fbErrorText(e));
    } finally {
      setBusy(false);
    }
  };

  const admin = async (action: () => Promise<unknown>, done: string, after?: () => void) => {
    try {
      await action();
      toast(done);
      after?.();
    } catch (e) {
      toast(fbErrorText(e));
    }
  };

  return (
    <>
      <div className="fb-meta">
        <span className="tagpill" style={{ padding: "2px 8px" }}>
          {post.category}
        </span>
        {post.hot && <span className="hot">HOT</span>}
        <StatusPill status={post.status} />
      </div>
      <h3 style={{ margin: 0, fontFamily: "var(--display)", fontWeight: 400, fontSize: 24, textWrap: "balance", overflowWrap: "anywhere" }}>{post.title}</h3>
      <div className="small">익명{post.is_mine ? " (내 글)" : ""}</div>
      <div className="letter-body" style={{ fontSize: 16, lineHeight: 1.7 }}>
        {post.body}
      </div>
      <div className="row-between">
        <button
          type="button"
          className="btn small"
          aria-pressed={post.liked}
          style={{ borderRadius: 999, background: post.liked ? "var(--rose-soft)" : "var(--white)" }}
          disabled={post.is_mine}
          onClick={like}
        >
          <HeartIcon size={18} />
          {post.liked ? "공감했어요" : "공감"} · {post.likes}
        </button>
        {isAdmin && (
          <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <label className="flabel" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              상태
              <select
                value={post.status}
                style={selectStyle}
                onChange={(e) => {
                  const status = e.target.value as TFeedbackStatus;
                  admin(() => setFeedbackStatus(post.id, status), `상태를 “${status}”(으)로 바꿨어요`, () => setPost({ ...post, status }));
                }}
              >
                {(Object.keys(FB_STATUS) as TFeedbackStatus[]).map((st) => (
                  <option key={st}>{st}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="btn small"
              onClick={() => window.confirm("이 의견을 지울까요?") && admin(() => deleteFeedback(post.id), "의견을 지웠어요", onBack)}
            >
              글 지우기
            </button>
          </span>
        )}
      </div>

      <div className="field">
        <div className="flabel">댓글 {post.comments?.length ?? 0}</div>
        {post.comments?.length ? (
          post.comments.map((c) => (
            <div key={c.id} className={`cmt${c.is_admin ? " admin" : ""}`}>
              <span className="row-between">
                <span className="who">
                  {c.author_label}
                  {c.is_mine ? " (나)" : ""}
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    className="btn small"
                    style={{ minHeight: 32 }}
                    onClick={() =>
                      window.confirm("이 댓글을 지울까요?") &&
                      admin(() => deleteFeedbackComment(c.id), "댓글을 지웠어요", () =>
                        setPost({ ...post, comments: post.comments?.filter((x) => x.id !== c.id) }),
                      )
                    }
                  >
                    지우기
                  </button>
                )}
              </span>
              {c.body}
            </div>
          ))
        ) : (
          <p className="small" style={{ margin: 0 }}>
            첫 댓글을 남겨 주세요.
          </p>
        )}
      </div>

      <div className="field">
        <label className="flabel" htmlFor="fbCmt">
          {myLabel}(으)로 댓글 달기
        </label>
        <textarea
          id="fbCmt"
          className="lined"
          rows={2}
          maxLength={300}
          placeholder="300자 안에서 적어 주세요"
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            setCommentError(null);
          }}
        />
        {commentError && (
          <p className="err" role="alert">
            {commentError}
          </p>
        )}
      </div>

      {!post.is_mine && (
        <div className="row-between">
          <span className="small">불편한 글이면 숨기거나 신고할 수 있어요.</span>
          <span style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn small" onClick={() => admin(() => hideFeedback(post.id), "이 의견을 숨겼어요", onBack)}>
              숨기기
            </button>
            <button
              type="button"
              className="btn small"
              disabled={reported}
              onClick={() => admin(() => reportFeedback(post.id), "신고했어요. 3명이 신고하면 모두에게서 숨겨져요", () => setReported(true))}
            >
              {reported ? "신고했어요" : "신고하기"}
            </button>
          </span>
        </div>
      )}

      <div className="actions">
        <button type="button" className="btn" onClick={onBack}>
          목록으로
        </button>
        <button type="button" className="btn primary" onClick={send} disabled={busy}>
          {busy ? "다는 중…" : "댓글 달기"}
        </button>
      </div>
    </>
  );
}

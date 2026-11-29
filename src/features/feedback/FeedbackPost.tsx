"use client";

import { useEffect, useState, type RefObject } from "react";
import { HeartIcon } from "@/shared/ui";
import { FEEDBACK_STATUS_COLORS, deleteFeedback, hideFeedback, reportFeedback, setFeedbackStatus, type IFeedbackView, type TFeedbackStatus } from "./api";
import { FeedbackComments } from "./FeedbackComments";
import { BackToListButton, StatusPill } from "./FeedbackParts";
import { runFeedbackAction, useFeedbackPost } from "./useFeedbackPost";

const COMMENT_MAX_LENGTH = 300;
const STATUS_OPTIONS = Object.keys(FEEDBACK_STATUS_COLORS) as TFeedbackStatus[];
const SELECT_STYLE = { height: 44, padding: "0 10px", background: "var(--white)", border: "2.5px solid var(--ink)", borderRadius: 12, fontFamily: "inherit", fontSize: 14, color: "var(--ink)" };

interface IAdminToolsProps {
  post: IFeedbackView;
  onChanged: (post: IFeedbackView) => void;
  onDeleted: () => void;
}

function AdminTools({ post, onChanged, onDeleted }: IAdminToolsProps) {
  const handleStatus = (status: TFeedbackStatus) =>
    void runFeedbackAction({ request: () => setFeedbackStatus(post.id, status), doneText: `상태를 “${status}”(으)로 바꿨어요`, onDone: () => onChanged({ ...post, status }) });
  const handleDelete = () => {
    if (!window.confirm("이 의견을 지울까요?")) return;
    void runFeedbackAction({ request: () => deleteFeedback(post.id), doneText: "의견을 지웠어요", onDone: onDeleted });
  };

  return (
    <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <label className="flabel" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        상태
        <select value={post.status} style={SELECT_STYLE} onChange={(event) => handleStatus(event.target.value as TFeedbackStatus)}>
          {STATUS_OPTIONS.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>
      <button type="button" className="btn small" onClick={handleDelete}>
        글 지우기
      </button>
    </span>
  );
}

interface IFeedbackPostProps {
  postId: string;
  isAdmin: boolean;
  dirtyRef: RefObject<boolean>;
  onBack: () => void;
}

export function FeedbackPost({ postId, isAdmin, dirtyRef, onBack }: IFeedbackPostProps) {
  const { data, state, actions } = useFeedbackPost(postId);
  const [isReported, setIsReported] = useState<boolean>(false);

  useEffect(
    function trackDirty() {
      dirtyRef.current = data.comment.trim() !== "";
    },
    [data.comment, dirtyRef],
  );

  if (state.error) {
    return (
      <>
        <p className="err">{state.error}</p>
        <div className="actions">
          <BackToListButton onBack={onBack} />
        </div>
      </>
    );
  }
  const post = data.post;
  if (!post) return <p className="small">의견을 여는 중이에요…</p>;

  const myLabel = isAdmin ? "운영자" : post.is_mine ? "글쓴이" : "익명";

  return (
    <>
      <div className="fb-meta">
        <span className="tagpill" style={{ padding: "2px 8px" }}>
          {post.category}
        </span>
        {post.is_hot && <span className="hot">HOT</span>}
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
          aria-pressed={post.is_liked}
          style={{ borderRadius: 999, background: post.is_liked ? "var(--rose-soft)" : "var(--white)" }}
          disabled={post.is_mine}
          onClick={actions.like}
        >
          <HeartIcon size={18} />
          {post.is_liked ? "공감했어요" : "공감"} · {post.likes}
        </button>
        {isAdmin && <AdminTools post={post} onChanged={actions.setPost} onDeleted={onBack} />}
      </div>

      <FeedbackComments
        comments={post.comments ?? []}
        isAdmin={isAdmin}
        onDeleted={(commentId) => actions.setPost({ ...post, comments: post.comments?.filter((comment) => comment.id !== commentId) })}
      />

      <div className="field">
        <label className="flabel" htmlFor="fbCmt">
          {myLabel}(으)로 댓글 달기
        </label>
        <textarea
          id="fbCmt"
          className="lined"
          rows={2}
          maxLength={COMMENT_MAX_LENGTH}
          placeholder={`${COMMENT_MAX_LENGTH}자 안에서 적어 주세요`}
          value={data.comment}
          onChange={(event) => actions.changeComment(event.target.value)}
        />
        {state.commentError && (
          <p className="err" role="alert">
            {state.commentError}
          </p>
        )}
      </div>

      {!post.is_mine && (
        <div className="row-between">
          <span className="small">불편한 글이면 숨기거나 신고할 수 있어요.</span>
          <span style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn small" onClick={() => void runFeedbackAction({ request: () => hideFeedback(post.id), doneText: "이 의견을 숨겼어요", onDone: onBack })}>
              숨기기
            </button>
            <button
              type="button"
              className="btn small"
              disabled={isReported}
              onClick={() => void runFeedbackAction({ request: () => reportFeedback(post.id), doneText: "신고했어요. 3명이 신고하면 모두에게서 숨겨져요", onDone: () => setIsReported(true) })}
            >
              {isReported ? "신고했어요" : "신고하기"}
            </button>
          </span>
        </div>
      )}

      <div className="actions">
        <BackToListButton onBack={onBack} />
        <button type="button" className="btn primary" onClick={actions.sendComment} disabled={state.isSending}>
          {state.isSending ? "다는 중…" : "댓글 달기"}
        </button>
      </div>
    </>
  );
}

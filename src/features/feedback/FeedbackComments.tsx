"use client";

import { deleteFeedbackComment, type IFeedbackComment } from "./api";
import { runFeedbackAction } from "./useFeedbackPost";

interface IFeedbackCommentsProps {
  comments: IFeedbackComment[];
  isAdmin: boolean;
  onDeleted: (commentId: string) => void;
}

export function FeedbackComments({ comments, isAdmin, onDeleted }: IFeedbackCommentsProps) {
  const handleDelete = (commentId: string) => {
    if (!window.confirm("이 댓글을 지울까요?")) return;
    void runFeedbackAction({ request: () => deleteFeedbackComment(commentId), doneText: "댓글을 지웠어요", onDone: () => onDeleted(commentId) });
  };

  return (
    <div className="field">
      <div className="flabel">댓글 {comments.length}</div>
      {comments.length === 0 && (
        <p className="small" style={{ margin: 0 }}>
          첫 댓글을 남겨 주세요.
        </p>
      )}
      {comments.map((comment) => (
        <div key={comment.id} className={`cmt${comment.is_admin ? " admin" : ""}`}>
          <span className="row-between">
            <span className="who">
              {comment.author_label}
              {comment.is_mine ? " (나)" : ""}
            </span>
            {isAdmin && (
              <button type="button" className="btn small" style={{ minHeight: 32 }} onClick={() => handleDelete(comment.id)}>
                지우기
              </button>
            )}
          </span>
          {comment.body}
        </div>
      ))}
    </div>
  );
}

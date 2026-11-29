"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { toast } from "@/shared/ui";
import { FEEDBACK_CATEGORIES, createFeedback, feedbackErrorText, type TFeedbackCategory } from "./api";
import { BackToListButton } from "./FeedbackParts";

const TITLE_MAX_LENGTH = 40;
const BODY_MAX_LENGTH = 1000;

interface IFeedbackWriteProps {
  dirtyRef: RefObject<boolean>;
  onBack: () => void;
  onDone: (postId: string) => void;
}

export function FeedbackWrite({ dirtyRef, onBack, onDone }: IFeedbackWriteProps) {
  const [category, setCategory] = useState<TFeedbackCategory>(FEEDBACK_CATEGORIES[0]);
  const [title, setTitle] = useState<string>("");
  const [body, setBody] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError("제목을 적어 주세요.");
      return titleRef.current?.focus();
    }
    if (!body.trim()) {
      setError("내용을 적어 주세요.");
      return bodyRef.current?.focus();
    }
    setIsSubmitting(true);
    try {
      const { post_id: postId } = await createFeedback({ category, title, body });
      toast("의견을 올렸어요");
      onDone(postId);
    } catch (submitError) {
      setError(feedbackErrorText(submitError));
      setIsSubmitting(false);
    }
  };

  useEffect(
    function trackDirty() {
      dirtyRef.current = title.trim() !== "" || body.trim() !== "";
    },
    [title, body, dirtyRef],
  );

  return (
    <>
      <div className="field">
        <div className="flabel">어떤 의견인가요?</div>
        <div className="chips">
          {FEEDBACK_CATEGORIES.map((option) => (
            <button key={option} type="button" className={`chip${option === category ? " on" : ""}`} aria-pressed={option === category} onClick={() => setCategory(option)}>
              {option}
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
          maxLength={TITLE_MAX_LENGTH}
          autoComplete="off"
          placeholder="한 줄로 적어 주세요"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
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
          maxLength={BODY_MAX_LENGTH}
          placeholder="불편했던 점, 바라는 점, 좋았던 점을 편하게 적어 주세요"
          value={body}
          onChange={(event) => {
            setBody(event.target.value);
            setError(null);
          }}
        />
        <div className="row-between small">
          <span>익명으로 올라가요</span>
          <span>
            {body.length} / {BODY_MAX_LENGTH}자
          </span>
        </div>
      </div>
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <BackToListButton onBack={onBack} />
        <button type="button" className="btn primary" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? "올리는 중…" : "올리기"}
        </button>
      </div>
    </>
  );
}

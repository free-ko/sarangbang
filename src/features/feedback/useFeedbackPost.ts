"use client";

import { useEffect, useState } from "react";
import { toast } from "@/shared/ui";
import { commentFeedback, feedbackErrorText, getFeedbackPost, likeFeedback, type IFeedbackView } from "./api";

interface IRunActionParams {
  request: () => Promise<unknown>;
  doneText: string;
  onDone?: () => void;
}

export async function runFeedbackAction({ request, doneText, onDone }: IRunActionParams) {
  try {
    await request();
    toast(doneText);
    onDone?.();
  } catch (error) {
    toast(feedbackErrorText(error));
  }
}

export function useFeedbackPost(postId: string) {
  const [post, setPost] = useState<IFeedbackView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [comment, setComment] = useState<string>("");
  const [commentError, setCommentError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState<boolean>(false);

  const like = async () => {
    if (!post || post.is_liked || post.is_mine) return;
    try {
      const result = await likeFeedback(post.id);
      if (result.is_hot && !post.is_hot) toast("공감 5개가 모여 HOT 의견이 됐어요");
      setPost({ ...post, is_liked: true, likes: result.likes, is_hot: result.is_hot });
    } catch (likeError) {
      toast(feedbackErrorText(likeError));
    }
  };

  const sendComment = async () => {
    if (!post) return;
    if (!comment.trim()) return setCommentError("댓글을 한 글자 이상 적어 주세요.");
    setIsSending(true);
    try {
      setPost(await commentFeedback(post.id, comment));
      setComment("");
      setCommentError(null);
    } catch (sendError) {
      setCommentError(feedbackErrorText(sendError));
    } finally {
      setIsSending(false);
    }
  };

  const changeComment = (text: string) => {
    setComment(text);
    setCommentError(null);
  };

  useEffect(
    function loadPost() {
      getFeedbackPost(postId)
        .then(setPost)
        .catch((loadError) => setError(feedbackErrorText(loadError)));
    },
    [postId],
  );

  return {
    data: { post, comment },
    state: { error, commentError, isSending },
    actions: { setPost, like, sendComment, changeComment },
  };
}

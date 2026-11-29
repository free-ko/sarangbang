"use client";

import { useRef, useState } from "react";
import { Modal } from "@/shared/ui";
import { FeedbackList } from "./FeedbackList";
import { FeedbackIcon } from "./FeedbackParts";
import { FeedbackPost } from "./FeedbackPost";
import { FeedbackWrite } from "./FeedbackWrite";

type TFeedbackView = { kind: "list" } | { kind: "write" } | { kind: "post"; postId: string };

const SUBTITLES: Partial<Record<TFeedbackView["kind"], string>> = {
  list: "사랑방을 더 좋게 만들 의견을 익명으로 남겨 주세요",
  write: "글쓴이는 “익명”으로만 보여요",
};

interface IFeedbackModalProps {
  isAdmin: boolean;
  onClose: () => void;
}

// [정책]: 의견 게시판은 목록, 글쓰기, 글 보기를 창 하나에서 오가요 (US-20, US-21).
export function FeedbackModal({ isAdmin, onClose }: IFeedbackModalProps) {
  const [view, setView] = useState<TFeedbackView>({ kind: "list" });
  const dirtyRef = useRef<boolean>(false);
  const backToList = () => setView({ kind: "list" });

  return (
    <Modal
      title={view.kind === "write" ? "의견 쓰기" : "의견 게시판"}
      sub={SUBTITLES[view.kind]}
      icon={<FeedbackIcon />}
      isWide={view.kind !== "write"}
      onClose={onClose}
      isDirty={() => dirtyRef.current}
    >
      {view.kind === "list" && <FeedbackList onWrite={() => setView({ kind: "write" })} onOpen={(postId) => setView({ kind: "post", postId })} />}
      {view.kind === "write" && (
        <FeedbackWrite
          dirtyRef={dirtyRef}
          onBack={backToList}
          onDone={(postId) => {
            dirtyRef.current = false;
            setView({ kind: "post", postId });
          }}
        />
      )}
      {view.kind === "post" && <FeedbackPost postId={view.postId} isAdmin={isAdmin} dirtyRef={dirtyRef} onBack={backToList} />}
    </Modal>
  );
}

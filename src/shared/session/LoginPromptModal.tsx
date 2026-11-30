"use client";

import { useState } from "react";
import { signInWithGoogle } from "@/shared/supabase";
import { Modal } from "@/shared/ui";

const UNLOCKED_FEATURES = ["고민 편지 쓰기와 답장", "채팅과 고백", "소원 걸기와 공감", "캐릭터 키우기"] as const;

interface ILoginPromptModalProps {
  feature: string;
  onClose: () => void;
}

export function LoginPromptModal({ feature, onClose }: ILoginPromptModalProps) {
  const [isPending, setIsPending] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);

  const handleSignInClick = async () => {
    setIsPending(true);
    setHasError(false);
    const { isFailed } = await signInWithGoogle();
    if (!isFailed) return;
    setIsPending(false);
    setHasError(true);
  };

  return (
    <Modal title="로그인하면 할 수 있어요" sub={`${feature} 구글 계정으로 들어와 주세요`} onClose={onClose}>
      <p style={{ margin: 0, lineHeight: 1.7 }}>
        마을에서는 무작위 닉네임으로만 보여요. 구글 이메일은 다른 사람에게 보이지 않아요.
      </p>
      <div className="chips">
        {UNLOCKED_FEATURES.map((unlockedFeature) => (
          <span key={unlockedFeature} className="tagpill" style={{ padding: "4px 10px" }}>
            {unlockedFeature}
          </span>
        ))}
      </div>
      {hasError && (
        <p role="alert" className="err">
          로그인을 시작하지 못했어요. 잠시 뒤에 다시 시도해 주세요.
        </p>
      )}
      <div className="actions">
        <button type="button" className="btn" onClick={onClose}>
          계속 구경하기
        </button>
        <button type="button" className="btn primary" onClick={handleSignInClick} disabled={isPending}>
          {isPending ? "구글로 이동하는 중…" : "구글로 들어가기"}
        </button>
      </div>
    </Modal>
  );
}

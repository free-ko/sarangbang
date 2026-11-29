"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/shared/supabase";
import { CharacterSvg } from "@/shared/character";
import { COLORS, randomNickname, type TClothColor } from "./names";
import { ensureProfile } from "./api";
import type { IMe } from "./types";

const ERROR_TEXT: Record<string, string> = {
  invalid_nickname: "닉네임은 무작위 이름만 쓸 수 있어요. 다른 이름을 눌러 주세요.",
  invalid_color: "옷 색을 다시 골라 주세요.",
  not_signed_in: "로그인이 풀렸어요. 다시 로그인해 주세요.",
};
const DEFAULT_ERROR_TEXT = "저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요.";
const PREVIEW_MIN_LEVEL = 2;

interface IProfileDraft {
  nickname: string;
  color: TClothColor;
}

type TProfileModalProps =
  | {
      // [주의]: 처음 들어올 때는 무작위 닉네임 · 색을 서버에서 정해 initial로 내려줘요. 클라이언트에서 정하면 hydration 값이 어긋나요.
      me: null;
      initial: IProfileDraft;
      onClose?: never;
    }
  | {
      me: IMe;
      initial?: never;
      onClose: () => void;
    };

export function ProfileModal({ me, initial, onClose }: TProfileModalProps) {
  const router = useRouter();
  const isEditing = me !== null;
  const [nickname, setNickname] = useState<string>(me?.nickname ?? initial!.nickname);
  const [color, setColor] = useState<TClothColor>(me?.color ?? initial!.color);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmitClick = () => {
    setErrorMessage(null);
    startTransition(async () => {
      try {
        await ensureProfile(createClient(), { nickname, color });
        onClose?.();
        router.refresh();
      } catch (error) {
        const errorCode = error instanceof Error ? error.message : "";
        setErrorMessage(ERROR_TEXT[errorCode] ?? DEFAULT_ERROR_TEXT);
      }
    });
  };

  const submitLabel = isEditing ? "이 모습으로 바꾸기" : "이 모습으로 들어가기";

  return (
    <div className="modal">
      <section role="dialog" aria-modal="true" aria-labelledby="profile-title" className="panel">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 id="profile-title" className="font-display text-2xl">
              {isEditing ? "내 모습 바꾸기" : "사랑방에 들어가기"}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">닉네임은 무작위로 정해져서 누군지 알 수 없어요.</p>
          </div>
          {isEditing && (
            <button type="button" className="btn small" onClick={onClose} aria-label="닫기">
              ✕
            </button>
          )}
        </header>

        <div className="flex flex-wrap items-center gap-[18px]">
          <div className="grid h-[120px] w-[110px] flex-none place-items-center rounded-[18px] border-[2.5px] border-ink bg-rose-soft">
            <CharacterSvg level={Math.max(PREVIEW_MIN_LEVEL, me?.level ?? PREVIEW_MIN_LEVEL)} color={color} width={80} />
          </div>

          <div className="flex min-w-[200px] flex-1 flex-col gap-2">
            <div className="text-sm font-bold">내 닉네임</div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-2xl" aria-live="polite">
                {nickname}
              </span>
              <button type="button" className="btn small" onClick={() => setNickname((currentNickname) => randomNickname(currentNickname))}>
                다른 이름
              </button>
            </div>

            <div className="mt-1.5 text-sm font-bold" id="color-label">
              옷 색
            </div>
            <div className="flex flex-wrap gap-2.5" role="group" aria-labelledby="color-label">
              {COLORS.map((colorOption) => (
                <button
                  key={colorOption.value}
                  type="button"
                  className={`swatch${colorOption.value === color ? " on" : ""}`}
                  style={{ background: colorOption.value }}
                  aria-label={colorOption.name}
                  aria-pressed={colorOption.value === color}
                  onClick={() => setColor(colorOption.value)}
                />
              ))}
            </div>
          </div>
        </div>

        {isEditing && (
          <p className="text-sm text-ink-soft">예전에 쓴 편지에는 그때의 닉네임이 그대로 남아요.</p>
        )}

        {errorMessage && (
          <p role="alert" className="text-sm font-bold text-rose-dark">
            {errorMessage}
          </p>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button type="button" className="btn primary flex-1" onClick={handleSubmitClick} disabled={isPending}>
            {isPending ? "저장하는 중…" : submitLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

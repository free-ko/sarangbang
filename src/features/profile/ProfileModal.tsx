"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/shared/supabase/client";
import { CharacterSvg } from "@/shared/character/CharacterSvg";
import { COLORS, randomNickname, type ClothColor } from "./names";
import { ensureProfile } from "./api";
import type { Me } from "./types";

const ERROR_TEXT: Record<string, string> = {
  invalid_nickname: "닉네임은 무작위 이름만 쓸 수 있어요. 다른 이름을 눌러 주세요.",
  invalid_color: "옷 색을 다시 골라 주세요.",
  not_signed_in: "로그인이 풀렸어요. 다시 로그인해 주세요.",
};

type Props =
  | {
      /** 처음 들어올 때. 무작위 값은 서버에서 한 번 정해 내려줘야 hydration 값이 어긋나지 않아요. */
      me: null;
      initial: { nickname: string; color: ClothColor };
      onClose?: never;
    }
  | {
      /** 닉네임·옷 색을 바꿀 때 */
      me: Me;
      initial?: never;
      onClose: () => void;
    };

export function ProfileModal({ me, initial, onClose }: Props) {
  const router = useRouter();
  const editing = me !== null;
  const [nickname, setNickname] = useState(me?.nickname ?? initial!.nickname);
  const [color, setColor] = useState<ClothColor>(me?.color ?? initial!.color);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    setError(null);
    startTransition(async () => {
      try {
        await ensureProfile(createClient(), nickname, color);
        onClose?.();
        router.refresh();
      } catch (e) {
        const message = e instanceof Error ? e.message : "";
        setError(ERROR_TEXT[message] ?? "저장하지 못했어요. 잠시 뒤에 다시 시도해 주세요.");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-auto bg-ink/55 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="profile-title" className="panel">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 id="profile-title" className="font-display text-2xl">
              {editing ? "내 모습 바꾸기" : "사랑방에 들어가기"}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">닉네임은 무작위로 정해져서 누군지 알 수 없어요.</p>
          </div>
          {editing && (
            <button type="button" className="btn btn-small" onClick={onClose} aria-label="닫기">
              ✕
            </button>
          )}
        </header>

        <div className="flex flex-wrap items-center gap-[18px]">
          <div className="grid h-[120px] w-[110px] flex-none place-items-center rounded-[18px] border-[2.5px] border-ink bg-rose-soft">
            <CharacterSvg level={Math.max(2, me?.level ?? 1)} color={color} width={80} />
          </div>

          <div className="flex min-w-[200px] flex-1 flex-col gap-2">
            <div className="text-sm font-bold">내 닉네임</div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-2xl" aria-live="polite">
                {nickname}
              </span>
              <button type="button" className="btn btn-small" onClick={() => setNickname((n) => randomNickname(n))}>
                다른 이름
              </button>
            </div>

            <div className="mt-1.5 text-sm font-bold" id="color-label">
              옷 색
            </div>
            <div className="flex flex-wrap gap-2.5" role="group" aria-labelledby="color-label">
              {COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className="swatch"
                  style={{ background: c.value }}
                  aria-label={c.name}
                  aria-pressed={c.value === color}
                  onClick={() => setColor(c.value)}
                />
              ))}
            </div>
          </div>
        </div>

        {editing && (
          <p className="text-sm text-ink-soft">예전에 쓴 편지에는 그때의 닉네임이 그대로 남아요.</p>
        )}

        {error && (
          <p role="alert" className="text-sm font-bold text-rose-dark">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button type="button" className="btn btn-primary flex-1" onClick={submit} disabled={pending}>
            {pending ? "저장하는 중…" : editing ? "이 모습으로 바꾸기" : "이 모습으로 들어가기"}
          </button>
        </div>
      </section>
    </div>
  );
}

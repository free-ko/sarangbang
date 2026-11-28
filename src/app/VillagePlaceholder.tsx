"use client";

import { useState } from "react";
import { CharacterSvg } from "@/shared/character/CharacterSvg";
import { ProfileModal } from "@/features/profile/ProfileModal";
import type { Me } from "@/features/profile/types";

/** T3에서 실제 마을 화면으로 바꿔요. 지금은 입장 결과만 보여 줘요. */
export function VillagePlaceholder({ me }: { me: Me }) {
  const [editing, setEditing] = useState(false);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4">
      <div className="flex flex-col items-center gap-2">
        <CharacterSvg level={me.level} color={me.color} width={96} />
        <p className="rounded-full border-[2.5px] border-ink bg-paper px-3.5 py-1 font-display text-base">
          {me.nickname} (나)
        </p>
        <p className="text-sm text-ink-soft">
          Lv.{me.level} · 사랑 {me.love}개
        </p>
      </div>

      <p className="text-ink-soft">마을은 T3에서 만들어요.</p>

      <div className="flex flex-wrap justify-center gap-2.5">
        <button type="button" className="btn" onClick={() => setEditing(true)}>
          닉네임 · 옷 색 바꾸기
        </button>
        <form action="/auth/signout" method="post">
          <button type="submit" className="btn">
            나가기
          </button>
        </form>
      </div>

      {editing && <ProfileModal me={me} onClose={() => setEditing(false)} />}
    </main>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/shared/supabase/client";
import type { SceneId } from "../world/constants";

/**
 * 모든 장면의 접속 인원 (이동 메뉴에 "카페 2명"처럼 보여 줘요).
 * 공개 채널 lobby에 내가 있는 장면만 올려요. 닉네임 · 사용자 id는 싣지 않아요.
 */
export function useLobby(enabled: boolean, sid: string, scene: SceneId) {
  const [counts, setCounts] = useState<Partial<Record<SceneId, number>>>({});
  const chRef = useRef<RealtimeChannel | null>(null);
  const sceneRef = useRef(scene);
  useEffect(() => {
    sceneRef.current = scene;
  });

  useEffect(() => {
    if (!enabled || !sid) return;
    const supabase = createClient();
    let cancelled = false;
    let ch: RealtimeChannel | null = null;
    const start = async () => {
      const leftover = supabase.getChannels().find((c) => c.topic === "realtime:lobby");
      if (leftover) await supabase.removeChannel(leftover);
      if (cancelled) return;
      ch = supabase.channel("lobby", { config: { presence: { key: sid } } });
      chRef.current = ch;
      const c = ch;
      c.on("presence", { event: "sync" }, () => {
        const next: Partial<Record<SceneId, number>> = {};
        for (const metas of Object.values(c.presenceState<{ scene: SceneId }>())) {
          const s = metas[0]?.scene;
          if (s) next[s] = (next[s] ?? 0) + 1;
        }
        setCounts(next);
      });
      c.subscribe((st) => {
        if (st === "SUBSCRIBED") void c.track({ scene: sceneRef.current });
      });
    };
    void start();
    return () => {
      cancelled = true;
      if (ch) void supabase.removeChannel(ch);
      chRef.current = null;
    };
  }, [enabled, sid]);

  // 장면을 옮기면 다시 알려요
  useEffect(() => {
    void chRef.current?.track({ scene });
  }, [scene]);

  return counts;
}

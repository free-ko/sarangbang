"use client";

import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/shared/supabase";

interface IPrivateChannelHandlers {
  onMessage: (event: string, payload: Record<string, unknown>) => void;
  /** presence가 바뀔 때. 나를 뺀 상대의 상태 목록 */
  onPresence?: (others: Record<string, unknown>[]) => void;
}

/**
 * 두 사람만 들어올 수 있는 비공개 채널 (room:<약속 id> · pair:<나가기 id>).
 * DB 정책(can_join_private)이 약속 · 나가기의 두 사람만 듣고 보낼 수 있게 막아요 (R-30).
 */
export function usePrivateChannel(topic: string | null, sid: string, events: readonly string[], handlers: IPrivateChannelHandlers) {
  const ref = useRef<RealtimeChannel | null>(null);
  const handlersRef = useRef(handlers);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    handlersRef.current = handlers;
  });
  const eventsKey = events.join(",");

  useEffect(() => {
    if (!topic) return;
    const supabase = createClient();
    let cancelled = false;
    let channel: RealtimeChannel | null = null;
    const start = async () => {
      const leftover = supabase.getChannels().find((c) => c.topic === `realtime:${topic}`);
      if (leftover) await supabase.removeChannel(leftover);
      // 비공개 채널은 로그인 토큰으로 권한을 확인해요
      await supabase.realtime.setAuth();
      if (cancelled) return;
      channel = supabase.channel(topic, { config: { private: true, presence: { key: sid }, broadcast: { self: false } } });
      ref.current = channel;
      const ch = channel;
      for (const ev of eventsKey.split(",")) {
        ch.on("broadcast", { event: ev }, ({ payload }) => handlersRef.current.onMessage(ev, payload as Record<string, unknown>));
      }
      ch.on("presence", { event: "sync" }, () => {
        const state = ch.presenceState<Record<string, unknown>>();
        const others = Object.entries(state)
          .filter(([key]) => key !== sid)
          .map(([, metas]) => metas[0])
          .filter(Boolean);
        handlersRef.current.onPresence?.(others);
      });
      ch.subscribe((s) => {
        if (s === "SUBSCRIBED") setReady(true);
        else if (s === "CHANNEL_ERROR" || s === "CLOSED" || s === "TIMED_OUT") setReady(false);
      });
    };
    void start();
    return () => {
      cancelled = true;
      setReady(false);
      if (channel) void supabase.removeChannel(channel);
      ref.current = null;
    };
  }, [topic, sid, eventsKey]);

  return {
    ready,
    send: (event: string, payload: Record<string, unknown>) => ref.current?.send({ type: "broadcast", event, payload }),
    track: (state: Record<string, unknown>) => ref.current?.track(state),
  };
}

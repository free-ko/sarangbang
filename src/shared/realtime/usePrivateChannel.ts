"use client";

import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { useLatestRef } from "@/shared/hooks";
import { createClient } from "@/shared/supabase";

const FAILED_STATUSES: readonly string[] = ["CHANNEL_ERROR", "CLOSED", "TIMED_OUT"];

export interface IPrivateChannelHandlers {
  onMessage: (event: string, payload: Record<string, unknown>) => void;
  onPresence?: (others: Record<string, unknown>[]) => void;
}

interface IUsePrivateChannelParams {
  topic: string | null;
  sid: string;
  events: readonly string[];
  handlers: IPrivateChannelHandlers;
}

// [정책]: DB 정책(can_join_private)이 약속과 나가기의 두 사람만 듣고 보낼 수 있게 막아요 (R-30).
export function usePrivateChannel({ topic, sid, events, handlers }: IUsePrivateChannelParams) {
  const channelRef = useRef<RealtimeChannel | null>(null);
  const handlersRef = useLatestRef(handlers);
  const [isReady, setIsReady] = useState<boolean>(false);
  const eventsKey = events.join(",");

  useEffect(
    function joinPrivateChannel() {
      if (!topic) return;
      const supabase = createClient();
      let isCancelled = false;
      let joinedChannel: RealtimeChannel | null = null;
      const join = async () => {
        const leftover = supabase.getChannels().find((channel) => channel.topic === `realtime:${topic}`);
        if (leftover) await supabase.removeChannel(leftover);
        // [백엔드]: 비공개 채널은 로그인 토큰으로 권한을 확인해서 구독 전에 토큰을 넣어야 해요.
        await supabase.realtime.setAuth();
        if (isCancelled) return;
        const channel = supabase.channel(topic, { config: { private: true, presence: { key: sid }, broadcast: { self: false } } });
        joinedChannel = channel;
        channelRef.current = channel;
        for (const eventName of eventsKey.split(",")) {
          channel.on("broadcast", { event: eventName }, ({ payload }) => handlersRef.current.onMessage(eventName, payload as Record<string, unknown>));
        }
        channel.on("presence", { event: "sync" }, () => {
          const others = Object.entries(channel.presenceState<Record<string, unknown>>())
            .filter(([key]) => key !== sid)
            .map(([, metas]) => metas[0])
            .filter(Boolean);
          handlersRef.current.onPresence?.(others);
        });
        channel.subscribe((status) => {
          if (status === "SUBSCRIBED") return setIsReady(true);
          if (FAILED_STATUSES.includes(status)) setIsReady(false);
        });
      };
      void join();
      return function leavePrivateChannel() {
        isCancelled = true;
        setIsReady(false);
        if (joinedChannel) void supabase.removeChannel(joinedChannel);
        channelRef.current = null;
      };
    },
    [topic, sid, eventsKey, handlersRef],
  );

  return {
    state: { isReady },
    actions: {
      send: (event: string, payload: Record<string, unknown>) => channelRef.current?.send({ type: "broadcast", event, payload }),
      track: (presence: Record<string, unknown>) => channelRef.current?.track(presence),
    },
  };
}

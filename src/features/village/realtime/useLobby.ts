"use client";

import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import type { TSceneId } from "@/entities/scene";
import { useLatestRef } from "@/shared/hooks";
import { createClient } from "@/shared/supabase";

const LOBBY_TOPIC = "lobby";

export type TLobbyCounts = Partial<Record<TSceneId, number>>;

interface IUseLobbyParams {
  isEnabled: boolean;
  isTracking: boolean;
  sid: string;
  scene: TSceneId;
}

// [정책]: 공개 채널 lobby에는 내가 있는 장면만 올려요. 닉네임과 사용자 id는 싣지 않아요.
export function useLobby({ isEnabled, isTracking, sid, scene }: IUseLobbyParams) {
  const [counts, setCounts] = useState<TLobbyCounts>({});
  const channelRef = useRef<RealtimeChannel | null>(null);
  const sceneRef = useLatestRef(scene);

  useEffect(
    function joinLobby() {
      if (!isEnabled || !sid) return;
      const supabase = createClient();
      let isCancelled = false;
      let joinedChannel: RealtimeChannel | null = null;
      const join = async () => {
        const leftover = supabase.getChannels().find((channel) => channel.topic === `realtime:${LOBBY_TOPIC}`);
        if (leftover) await supabase.removeChannel(leftover);
        if (isCancelled) return;
        const channel = supabase.channel(LOBBY_TOPIC, { config: { presence: { key: sid } } });
        joinedChannel = channel;
        channelRef.current = channel;
        channel.on("presence", { event: "sync" }, () => {
          const nextCounts: TLobbyCounts = {};
          for (const metas of Object.values(channel.presenceState<{ scene: TSceneId }>())) {
            const peerScene = metas[0]?.scene;
            if (peerScene) nextCounts[peerScene] = (nextCounts[peerScene] ?? 0) + 1;
          }
          setCounts(nextCounts);
        });
        channel.subscribe((status) => {
          if (status === "SUBSCRIBED" && isTracking) void channel.track({ scene: sceneRef.current });
        });
      };
      void join();
      return function leaveLobby() {
        isCancelled = true;
        if (joinedChannel) void supabase.removeChannel(joinedChannel);
        channelRef.current = null;
      };
    },
    [isEnabled, isTracking, sid, sceneRef],
  );

  useEffect(
    function announceScene() {
      if (isTracking) void channelRef.current?.track({ scene });
    },
    [scene, isTracking],
  );

  return { data: { counts } };
}

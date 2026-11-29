"use client";

import { useEffect, useState } from "react";
import { useLatestRef } from "@/shared/hooks";
import { muteSid, mutedSids, unmuteAll } from "./chat";

interface IUseMutedPeersParams {
  peerSids: string[];
  isRealtime: boolean;
}

export function useMutedPeers({ peerSids, isRealtime }: IUseMutedPeersParams) {
  const [mutedPeers, setMutedPeers] = useState<Set<string>>(() => new Set());
  const [mutedCount, setMutedCount] = useState<number>(0);
  const mutedPeersRef = useLatestRef(mutedPeers);
  const peerKey = [...peerSids].sort().join(",");

  const mute = async (sid: string) => {
    const count = isRealtime ? (await muteSid(sid)).count : mutedCount + 1;
    setMutedPeers((previousPeers) => new Set(previousPeers).add(sid));
    setMutedCount(count);
  };

  const unmuteEveryone = async () => {
    await unmuteAll();
    setMutedPeers(new Set());
    setMutedCount(0);
  };

  useEffect(
    function loadMutedPeers() {
      if (!isRealtime) return;
      mutedSids(peerKey ? peerKey.split(",") : [])
        .then(function applyMutedPeers(response) {
          setMutedPeers(new Set(response.sids));
          setMutedCount(response.count);
        })
        .catch(function ignoreMutedPeersError() {
          // [정책]: 불러오지 못하면 모두 보이는 채로 두고, 다음 입장 때 다시 불러와요.
        });
    },
    [peerKey, isRealtime],
  );

  return {
    data: { mutedPeers, mutedCount, mutedPeersRef },
    actions: { mute, unmuteEveryone },
  };
}

"use client";

import { useEffect, useState } from "react";
import type { TQuestProgress } from "@/features/quests";
import { useLatestRef } from "@/shared/hooks";
import { notifyIfHidden } from "@/shared/notify";
import { callRpc } from "@/shared/supabase";
import { toast } from "@/shared/ui";
import type { IMe } from "./types";

const REPLY_POLL_INTERVAL_MS = 20_000;

const fetchMe = () => callRpc<IMe | null>("get_me");

interface IUseMyStatusParams {
  me: IMe;
  isRealtime: boolean;
}

export function useMyStatus({ me, isRealtime }: IUseMyStatusParams) {
  const [love, setLove] = useState<number>(me.love);
  const [quests, setQuests] = useState<TQuestProgress>(me.quests ?? {});
  const [unread, setUnread] = useState<number>(me.unread_count ?? 0);
  const unreadRef = useLatestRef(unread);

  const applyFresh = (fresh: IMe) => {
    setLove(fresh.love);
    setQuests(fresh.quests ?? {});
    setUnread(fresh.unread_count ?? 0);
  };

  const refresh = async () => {
    try {
      const fresh = await fetchMe();
      if (fresh) applyFresh(fresh);
    } catch {
      // [정책]: 실패하면 다음 행동 때 다시 맞춰요.
    }
  };

  const markRead = () => setUnread(0);

  useEffect(
    function pollNewReplies() {
      if (!isRealtime) return;
      // [백엔드]: replies 테이블은 RLS로 막혀 있어 변경을 구독할 수 없어요. 그래서 get_me를 주기적으로 불러요.
      const timerId = window.setInterval(async function checkNewReplies() {
        try {
          const fresh = await fetchMe();
          if (!fresh) return;
          if ((fresh.unread_count ?? 0) > unreadRef.current) {
            const message = fresh.latest_reply_from ? `${fresh.latest_reply_from}님이 내 편지에 답장했어요` : "내 편지에 새 답장이 왔어요";
            toast(message);
            notifyIfHidden("사랑방", message);
          }
          applyFresh(fresh);
        } catch {
          // [정책]: 실패하면 다음 주기에 다시 확인해요.
        }
      }, REPLY_POLL_INTERVAL_MS);
      return function stopPollingReplies() {
        window.clearInterval(timerId);
      };
    },
    [isRealtime, unreadRef],
  );

  return {
    data: { love, quests, unread },
    actions: { setLove, refresh, markRead },
  };
}

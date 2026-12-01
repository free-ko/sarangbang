"use client";

import { useEffect, useRef, useState } from "react";
import { useLatestRef } from "@/shared/hooks";
import { sound } from "@/shared/sound";
import { toast } from "@/shared/ui";
import { bingoErrorText, getBingoRoom } from "./api";
import { WIN_LINES } from "./lines";
import type { IBingoRoom } from "./types";

// [정책]: 상대의 체크와 잠금은 빙고 창이 열려 있는 동안 몇 초마다 서버에서 다시 받아와요.
const POLL_INTERVAL_MS = 4000;

const PARTNER_LINE_TEXT: Record<number, string> = {
  1: "님이 1빙고를 만들었어요",
  2: "님이 2빙고예요. 한 줄만 더 만들면 이겨요!",
};

export function useBingoRoom(roomId: string) {
  const [room, setRoom] = useState<IBingoRoom | null>(null);
  const [celebrationLines, setCelebrationLines] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const previousRoomRef = useRef<IBingoRoom | null>(null);

  const applyRoom = (nextRoom: IBingoRoom) => {
    const previousRoom = previousRoomRef.current;
    previousRoomRef.current = nextRoom;
    setRoom(nextRoom);
    setErrorMessage(null);
    if (!previousRoom || previousRoom.id !== nextRoom.id) return;
    if (nextRoom.my_lines > previousRoom.my_lines) {
      sound("chime");
      setCelebrationLines(Math.min(nextRoom.my_lines, WIN_LINES));
    }
    const previousPartnerLines = previousRoom.partner_lines ?? 0;
    const partnerLines = nextRoom.partner_lines ?? 0;
    const partnerText = PARTNER_LINE_TEXT[partnerLines];
    if (partnerLines > previousPartnerLines && partnerText && nextRoom.partner_nickname) toast(`${nextRoom.partner_nickname}${partnerText}`);
    if (!previousRoom.is_partner_locked && nextRoom.is_partner_locked && nextRoom.partner_nickname) toast(`${nextRoom.partner_nickname}님이 빙고판을 잠갔어요`);
    if (!previousRoom.partner_nickname && nextRoom.partner_nickname) toast(`${nextRoom.partner_nickname}님이 빙고방에 들어왔어요`);
    if (previousRoom.status === "setup" && nextRoom.status === "playing") {
      sound("chime");
      toast("두 사람 모두 잠갔어요! 서로의 빙고판이 공개됐어요 🎲");
    }
    if (previousRoom.status === "playing" && nextRoom.winner === "partner") toast(`${nextRoom.partner_nickname}님이 먼저 3빙고를 만들었어요`);
  };
  const applyRoomRef = useLatestRef(applyRoom);

  const run = async (request: () => Promise<IBingoRoom>) => {
    setIsBusy(true);
    try {
      applyRoom(await request());
      return true;
    } catch (error) {
      toast(bingoErrorText(error));
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  useEffect(
    function pollBingoRoom() {
      let isCancelled = false;
      const load = async () => {
        try {
          const nextRoom = await getBingoRoom(roomId);
          if (!isCancelled) applyRoomRef.current(nextRoom);
        } catch (error) {
          if (!isCancelled) setErrorMessage(bingoErrorText(error));
        }
      };
      void load();
      const timerId = window.setInterval(load, POLL_INTERVAL_MS);
      return function stopPollingBingoRoom() {
        isCancelled = true;
        window.clearInterval(timerId);
      };
    },
    [roomId, applyRoomRef],
  );

  return {
    data: { room, celebrationLines },
    state: { errorMessage, isBusy },
    actions: { run, dismissCelebration: () => setCelebrationLines(null) },
  };
}

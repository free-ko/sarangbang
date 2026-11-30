"use client";

import { useEffect, useState } from "react";
import { useLatestRef } from "@/shared/hooks";
import { getWishes, WISH_COLORS, type IWishBoard } from "./wishes";

const POLL_INTERVAL_MS = 30_000;
const EMPTY_BOARD: IWishBoard = { wishes: [], total: 0, today_mine: 0 };
const PREVIEW_MINE_EVERY = 7;

function previewBoard(): IWishBoard {
  const isDevelopment = process.env.NODE_ENV === "development";
  const total = isDevelopment ? Number(new URLSearchParams(window.location.search).get("wishes") ?? 0) : 0;
  const wishes = Array.from({ length: total }, (_, index) => ({
    id: `dev-${index}`,
    body: `연습 소원 ${index + 1}번이에요`,
    author_nickname: "설레는 펭귄",
    color: WISH_COLORS[index % WISH_COLORS.length],
    is_mine: index % PREVIEW_MINE_EVERY === 0,
    is_reported: false,
  }));
  return { wishes, total, today_mine: 0 };
}

interface IUseWishBoardParams {
  isOnStreet: boolean;
  isRealtime: boolean;
  isGuest: boolean;
}

export function useWishBoard({ isOnStreet, isRealtime, isGuest }: IUseWishBoardParams) {
  const [board, setBoard] = useState<IWishBoard>(EMPTY_BOARD);
  const isOnStreetRef = useLatestRef(isOnStreet);

  const reload = async () => {
    try {
      const nextBoard = await getWishes(isGuest);
      if (isOnStreetRef.current) setBoard(nextBoard);
    } catch {
      // [정책]: 불러오지 못하면 다음 주기에 다시 불러와요.
    }
  };
  const reloadRef = useLatestRef(reload);

  useEffect(
    function pollWishesOnStreet() {
      if (!isOnStreet) return;
      if (!isRealtime) {
        // [정책]: 개발 미리보기에서는 ?wishes=60 같은 가짜 소원으로 트리 모양을 확인해요.
        void Promise.resolve().then(function showPreviewBoard() {
          setBoard(previewBoard());
        });
        return;
      }
      void reloadRef.current();
      const timerId = window.setInterval(function reloadWishes() {
        void reloadRef.current();
      }, POLL_INTERVAL_MS);
      return function stopPollingWishes() {
        window.clearInterval(timerId);
      };
    },
    [isOnStreet, isRealtime, reloadRef],
  );

  return {
    data: { board },
    actions: { reload },
  };
}

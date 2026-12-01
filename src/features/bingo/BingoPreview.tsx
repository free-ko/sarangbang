"use client";

import { useState } from "react";
import { BingoCelebration } from "./BingoCelebration";
import { BingoPlay } from "./BingoPlay";
import { BingoRoomHeader } from "./BingoRoomHeader";
import { BingoSetup } from "./BingoSetup";
import { orderedLayout } from "./lines";
import type { IBingoRoom } from "./types";

const DEFAULT_ITEMS = [
  "서로에게 꽃 선물하기", "한강 피크닉 하기", "인생네컷 찍기", "보드게임 카페 가기", "서로의 최애 맛집 데려가기",
  "함께 베이킹하기", "놀이공원 가기", "서점에서 서로 책 골라주기", "커플 아이템 맞추기", "야경 보러 가기",
  "서로의 어린 시절 이야기하기", "상대방을 위한 플레이리스트 만들기", "서로에게 손편지 쓰기", "방탈출 도전하기", "새로운 동네 탐방하기",
  "전시회 또는 미술관 가기", "함께 요리해서 먹기", "노래방에서 듀엣 부르기", "서로의 사진 찍어주기", "드라이브 또는 기차 여행",
  "커플 캐리커처 그리기", "하루 동안 상대방 취향 따라가기", "서로의 버킷리스트 공유하기", "처음 만났던 날처럼 데이트하기", "하루 동안 서로에게 칭찬 5개 하기",
];

const BASE_ROOM: IBingoRoom = {
  id: "preview",
  code: "K7M2QX",
  status: "setup",
  is_host: true,
  items: DEFAULT_ITEMS,
  my_nickname: "다정한 수달",
  partner_nickname: "설레는 펭귄",
  my_layout: null,
  is_my_locked: false,
  is_partner_locked: false,
  partner_layout: null,
  checked: [],
  my_lines: 0,
  partner_lines: null,
  winner: null,
  my_wish: null,
  partner_wish: null,
};

const PLAYING_ROOM: IBingoRoom = {
  ...BASE_ROOM,
  status: "playing",
  my_layout: orderedLayout(),
  partner_layout: [...orderedLayout()].reverse(),
  is_my_locked: true,
  is_partner_locked: true,
  checked: [1, 2, 3, 4, 5, 7, 13, 19],
  my_lines: 1,
  partner_lines: 1,
};

const DONE_ROOM: IBingoRoom = { ...PLAYING_ROOM, status: "done", checked: [1, 2, 3, 4, 5, 6, 11, 16, 21, 7, 13, 19, 25], my_lines: 3, partner_lines: 2, winner: "me" };

const ROOMS = { setup: BASE_ROOM, waiting: { ...BASE_ROOM, my_layout: orderedLayout(), is_my_locked: true }, playing: PLAYING_ROOM, done: DONE_ROOM } as const;

export type TBingoPreviewStage = keyof typeof ROOMS;

interface IBingoPreviewProps {
  stage: TBingoPreviewStage;
}

export function BingoPreview({ stage }: IBingoPreviewProps) {
  const [celebrationLines, setCelebrationLines] = useState<number | null>(stage === "done" ? 3 : null);
  const room = ROOMS[stage];
  const run = async () => true;

  return (
    <div className="panel" style={{ maxWidth: 820, margin: "0 auto" }}>
      <BingoRoomHeader room={room} onBack={() => {}} />
      {room.status === "setup" ? <BingoSetup room={room} isBusy={false} onRun={run} /> : <BingoPlay room={room} isBusy={false} onRun={run} />}
      {celebrationLines && <BingoCelebration lines={celebrationLines} onDone={() => setCelebrationLines(null)} />}
    </div>
  );
}

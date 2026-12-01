"use client";

import type { IBingoRoom } from "./types";

const STATUS_LABEL: Record<IBingoRoom["status"], string> = { setup: "준비 중", playing: "게임 중", done: "끝났어요" };

interface IBingoRoomHeaderProps {
  room: IBingoRoom;
  onBack: () => void;
}

export function BingoRoomHeader({ room, onBack }: IBingoRoomHeaderProps) {
  return (
    <div className="bingo-room-header">
      <button type="button" className="bingo-back" onClick={onBack} aria-label="빙고방 목록으로">
        ←
      </button>
      <span className="bingo-couple">
        {room.my_nickname} <span className="bingo-heart-mark">♡</span> {room.partner_nickname ?? "기다리는 중"}
      </span>
      <span className="tagpill">{STATUS_LABEL[room.status]}</span>
    </div>
  );
}

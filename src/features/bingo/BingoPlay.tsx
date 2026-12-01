"use client";

import { useState, type FormEvent } from "react";
import { toast } from "@/shared/ui";
import { setBingoWish, toggleBingoItem } from "./api";
import { BingoGrid } from "./BingoGrid";
import { CELL_COUNT, WIN_LINES, completedCells } from "./lines";
import type { IBingoRoom } from "./types";

const WISH_MAX_LENGTH = 100;

type TBoardOwner = "me" | "partner";

function linesText(lines: number) {
  if (lines >= WIN_LINES) return `${lines}빙고 완성!`;
  if (lines === 0) return "아직 빙고가 없어요";
  return `${lines}빙고 · ${WIN_LINES - lines}줄만 더!`;
}

function resultTitle(room: IBingoRoom) {
  if (room.winner === "both") return "🏆 둘이 동시에 3빙고! 둘 다 소원을 하나씩 가져요";
  if (room.winner === "me") return "🏆 3빙고 성공! 소원을 하나 말할 수 있어요";
  return `${room.partner_nickname}님이 먼저 3빙고를 만들었어요. 소원을 하나 들어줘요 💗`;
}

interface IBingoPlayProps {
  room: IBingoRoom;
  isBusy: boolean;
  onRun: (request: () => Promise<IBingoRoom>) => Promise<boolean>;
}

export function BingoPlay({ room, isBusy, onRun }: IBingoPlayProps) {
  const [boardOwner, setBoardOwner] = useState<TBoardOwner>("me");
  const [wish, setWish] = useState<string>("");
  const isPlaying = room.status === "playing";
  const isWinner = room.winner === "me" || room.winner === "both";
  const isMyBoard = boardOwner === "me";
  const layout = (isMyBoard ? room.my_layout : room.partner_layout) ?? [];
  const highlightedCells = completedCells(layout, room.checked);

  const handleCellClick = (cellIndex: number) => {
    if (!isPlaying || !isMyBoard) return;
    void onRun(() => toggleBingoItem(room.id, layout[cellIndex]));
  };

  const handleWishSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!wish.trim()) return toast("소원을 한 글자 이상 적어 주세요");
    const isSaved = await onRun(() => setBingoWish(room.id, wish));
    if (isSaved) toast("소원을 남겼어요. 상대 화면에도 보여요");
  };

  return (
    <>
      {!isPlaying && (
        <div className="bingo-result">
          <p className="bingo-waiting-title">{resultTitle(room)}</p>
          {room.partner_wish && (
            <p className="small" style={{ margin: 0 }}>
              {room.partner_nickname}님의 소원: <b>{room.partner_wish}</b>
            </p>
          )}
          {room.my_wish && (
            <p className="small" style={{ margin: 0 }}>
              내 소원: <b>{room.my_wish}</b>
            </p>
          )}
          {isWinner && !room.my_wish && (
            <form className="bingo-join" onSubmit={handleWishSubmit}>
              <input className="fb-input" aria-label="소원" placeholder="기분 좋게 들어줄 수 있는 소원을 적어 주세요" maxLength={WISH_MAX_LENGTH} value={wish} onChange={(event) => setWish(event.target.value)} />
              <button type="submit" className="btn primary" disabled={isBusy}>
                소원 남기기
              </button>
            </form>
          )}
        </div>
      )}

      <div className="row-between">
        <div className="chips" role="tablist">
          <button type="button" role="tab" className={`chip${isMyBoard ? " on" : ""}`} aria-selected={isMyBoard} onClick={() => setBoardOwner("me")}>
            내 판 · {room.my_lines}빙고
          </button>
          <button type="button" role="tab" className={`chip${!isMyBoard ? " on" : ""}`} aria-selected={!isMyBoard} onClick={() => setBoardOwner("partner")}>
            {room.partner_nickname} · {room.partner_lines ?? 0}빙고
          </button>
        </div>
        <span className="small">
          완료한 데이트 {room.checked.length} / {CELL_COUNT}
        </span>
      </div>
      <div className="bingo-track" aria-hidden="true">
        <div style={{ width: `${(room.checked.length / CELL_COUNT) * 100}%` }} />
      </div>

      <BingoGrid layout={layout} items={room.items} checked={room.checked} highlightedCells={highlightedCells} isInteractive={isPlaying && isMyBoard && !isBusy} onCellClick={handleCellClick} />

      <p className="small" style={{ margin: 0 }}>
        {isMyBoard ? linesText(room.my_lines) : linesText(room.partner_lines ?? 0)}
        {isPlaying && isMyBoard && " · 데이트를 하고 나면 그 칸을 눌러 체크해요. 체크는 두 사람 판에 같이 반영돼요."}
        {isPlaying && !isMyBoard && " · 상대 판은 보기만 할 수 있어요."}
      </p>
    </>
  );
}

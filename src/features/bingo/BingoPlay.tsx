"use client";

import { useState, type FormEvent } from "react";
import { toast } from "@/shared/ui";
import { setBingoWish, toggleBingoItem } from "./api";
import { BingoGrid } from "./BingoGrid";
import { CELL_COUNT, WIN_LINES, completedCells } from "./lines";
import type { IBingoRoom } from "./types";

const WISH_MAX_LENGTH = 100;
const WISH_EXAMPLES = ["다음 데이트 코스 내가 정하기", "좋아하는 디저트 사 주기", "하루 동안 사진 기사 해 주기", "손편지 한 장 써 주기"] as const;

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

interface ILineDotsProps {
  lines: number;
}

function LineDots({ lines }: ILineDotsProps) {
  return (
    <span className="bingo-dots-row" aria-label={`${lines}빙고`}>
      {Array.from({ length: WIN_LINES }, (_, index) => (
        <i key={index} className={index < lines ? "on" : ""} />
      ))}
    </span>
  );
}

interface IBingoPlayProps {
  room: IBingoRoom;
  isBusy: boolean;
  onRun: (request: () => Promise<IBingoRoom>) => Promise<boolean>;
}

export function BingoPlay({ room, isBusy, onRun }: IBingoPlayProps) {
  const [boardOwner, setBoardOwner] = useState<TBoardOwner>("me");
  const [wish, setWish] = useState<string>("");
  const [pendingItemNo, setPendingItemNo] = useState<number | null>(null);
  const isPlaying = room.status === "playing";
  const isWinner = room.winner === "me" || room.winner === "both";
  const isMyBoard = boardOwner === "me";
  const layout = (isMyBoard ? room.my_layout : room.partner_layout) ?? [];
  const highlightedCells = completedCells(layout, room.checked);

  const isPendingChecked = pendingItemNo !== null && room.checked.includes(pendingItemNo);

  const handleCellClick = (cellIndex: number) => {
    if (!isPlaying || !isMyBoard) return;
    setPendingItemNo(layout[cellIndex]);
  };

  const handleToggleConfirm = async () => {
    if (pendingItemNo === null) return;
    const itemNo = pendingItemNo;
    setPendingItemNo(null);
    const isDone = await onRun(() => toggleBingoItem(room.id, itemNo));
    if (isDone && !isPendingChecked) toast(`${room.items[itemNo - 1]} 완료! 두 사람 판에 같이 체크했어요 ♥`);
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
            <div className="bingo-rules" aria-label="소원 예시">
              {WISH_EXAMPLES.map((example) => (
                <button key={example} type="button" className="chip" onClick={() => setWish(example)}>
                  {example}
                </button>
              ))}
            </div>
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

      <div className="bingo-tabs" role="tablist">
        <button type="button" role="tab" className={isMyBoard ? "on" : ""} aria-selected={isMyBoard} onClick={() => setBoardOwner("me")}>
          <span>내 판</span>
          <LineDots lines={room.my_lines} />
        </button>
        <button type="button" role="tab" className={!isMyBoard ? "on" : ""} aria-selected={!isMyBoard} onClick={() => setBoardOwner("partner")}>
          <span>{room.partner_nickname}</span>
          <LineDots lines={room.partner_lines ?? 0} />
        </button>
      </div>
      <div className="bingo-progress">
        <div className="bingo-track" aria-hidden="true">
          <div style={{ width: `${(room.checked.length / CELL_COUNT) * 100}%` }} />
        </div>
        <span className="small">
          데이트 {room.checked.length}/{CELL_COUNT}
        </span>
      </div>

      <BingoGrid layout={layout} items={room.items} checked={room.checked} highlightedCells={highlightedCells} isInteractive={isPlaying && isMyBoard && !isBusy} onCellClick={handleCellClick} />

      {pendingItemNo !== null && (
        <div className="bingo-confirm floating" role="alertdialog" aria-label="데이트 체크 확인">
          <span>
            <b>
              {pendingItemNo}. {room.items[pendingItemNo - 1]}
            </b>
            <br />
            {isPendingChecked ? "체크를 취소할까요?" : "이 데이트 했어요?"}
          </span>
          <span style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn small" onClick={() => setPendingItemNo(null)}>
              {isPendingChecked ? "그대로 둘래요" : "아직이에요"}
            </button>
            <button type="button" className="btn small primary" onClick={handleToggleConfirm} disabled={isBusy}>
              {isPendingChecked ? "체크 취소" : "했어요 ♥"}
            </button>
          </span>
        </div>
      )}

      {pendingItemNo === null && (
        <p className="bingo-hint">
          {isMyBoard ? linesText(room.my_lines) : linesText(room.partner_lines ?? 0)}
          {isPlaying && isMyBoard && " · 데이트를 하면 그 칸을 눌러요"}
          {isPlaying && !isMyBoard && " · 상대 판은 보기만 해요"}
        </p>
      )}
    </>
  );
}

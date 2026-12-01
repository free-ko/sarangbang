"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "@/shared/ui";
import { bingoErrorText, createBingoRoom, getMyBingoRooms, joinBingoRoom } from "./api";
import type { IBingoRoomSummary } from "./types";

const CODE_LENGTH = 6;
const STATUS_TEXT: Record<IBingoRoomSummary["status"], string> = { setup: "준비 중", playing: "진행 중", done: "끝났어요" };

function roomHint(room: IBingoRoomSummary) {
  if (room.status === "setup" && !room.partner_nickname) return `초대 코드 ${room.code}를 상대에게 보내 주세요`;
  if (room.status === "setup") return "데이트 목록과 빙고판을 준비하는 중이에요";
  if (room.status === "playing") return "데이트를 하고 칸을 채워 가는 중이에요";
  if (room.winner === "both") return "둘이 동시에 3빙고! 소원을 하나씩 가져요";
  if (room.winner === "me") return "내가 이겼어요! 소원을 확인해 보세요";
  return `${room.partner_nickname}님이 이겼어요. 소원을 들어줄 차례예요`;
}

interface IBingoLobbyProps {
  onEnter: (roomId: string) => void;
}

export function BingoLobby({ onEnter }: IBingoLobbyProps) {
  const [rooms, setRooms] = useState<IBingoRoomSummary[] | null>(null);
  const [code, setCode] = useState<string>("");
  const [isBusy, setIsBusy] = useState<boolean>(false);

  const handleCreate = async () => {
    setIsBusy(true);
    try {
      const room = await createBingoRoom();
      toast("빙고방을 만들었어요. 초대 링크를 상대에게 보내 주세요");
      onEnter(room.id);
    } catch (error) {
      toast(bingoErrorText(error));
      setIsBusy(false);
    }
  };

  const handleJoin = async (event: FormEvent) => {
    event.preventDefault();
    if (code.trim().length !== CODE_LENGTH) return toast("초대 코드 6자리를 적어 주세요");
    setIsBusy(true);
    try {
      const room = await joinBingoRoom(code);
      onEnter(room.id);
    } catch (error) {
      toast(bingoErrorText(error));
      setIsBusy(false);
    }
  };

  useEffect(function loadMyRooms() {
    getMyBingoRooms()
      .then(setRooms)
      .catch((error) => {
        toast(bingoErrorText(error));
        setRooms([]);
      });
  }, []);

  return (
    <>
      <div className="bingo-rules">
        <span className="tagpill">① 같은 데이트 25개</span>
        <span className="tagpill">② 숫자 배치는 각자 비밀</span>
        <span className="tagpill">③ 3빙고 먼저 하면 소원 하나!</span>
      </div>
      <div className="bingo-start">
        <div className="bingo-start-card">
          <b>새로 시작하기</b>
          <span className="small">빙고방을 만들고 상대에게 초대 링크를 보내요</span>
          <button type="button" className="btn primary" onClick={handleCreate} disabled={isBusy}>
            빙고방 만들기
          </button>
        </div>
        <form className="bingo-start-card" onSubmit={handleJoin}>
          <b>초대받았어요</b>
          <span className="small">받은 링크를 누르거나 코드 6자리를 적어요</span>
          <div className="bingo-join">
            <input
              className="fb-input"
              aria-label="초대 코드"
              placeholder="예: K7M2QX"
              maxLength={CODE_LENGTH}
              autoComplete="off"
              autoCapitalize="characters"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
            />
            <button type="submit" className="btn" disabled={isBusy}>
              참여
            </button>
          </div>
        </form>
      </div>
      {rooms === null && <p className="small">빙고방을 불러오고 있어요…</p>}
      {rooms && rooms.length > 0 && (
        <>
          <div className="flabel">내 빙고방</div>
          <div className="bingo-rooms">
            {rooms.map((room) => (
              <button key={room.id} type="button" className="fb-row" onClick={() => onEnter(room.id)}>
                <span className="fb-meta">
                  <span className="tagpill" style={{ padding: "2px 8px" }}>
                    {STATUS_TEXT[room.status]}
                  </span>
                </span>
                <span className="fb-title">{room.partner_nickname ? `${room.partner_nickname}님과 데이트 빙고` : "상대를 기다리는 빙고방"}</span>
                <span className="small">{roomHint(room)}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

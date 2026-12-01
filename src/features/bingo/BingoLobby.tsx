"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "@/shared/ui";
import { bingoErrorText, createBingoRoom, getMyBingoRooms, joinBingoRoom } from "./api";
import type { IBingoRoomSummary } from "./types";

const CODE_LENGTH = 6;
const STATUS_TEXT: Record<IBingoRoomSummary["status"], string> = { setup: "준비 중", playing: "진행 중", done: "끝났어요" };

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
      toast("빙고방을 만들었어요. 초대 코드를 상대에게 알려 주세요");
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
        <span className="tagpill">5 × 5 데이트 미션</span>
        <span className="tagpill">각자 다른 숫자 배치</span>
        <span className="tagpill">3빙고 먼저 하면 소원 하나!</span>
      </div>
      <div className="bingo-start">
        <button type="button" className="btn primary" onClick={handleCreate} disabled={isBusy}>
          새 빙고방 만들기
        </button>
        <form className="bingo-join" onSubmit={handleJoin}>
          <input
            className="fb-input"
            aria-label="초대 코드"
            placeholder="초대 코드 6자리"
            maxLength={CODE_LENGTH}
            autoComplete="off"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
          />
          <button type="submit" className="btn" disabled={isBusy}>
            참여하기
          </button>
        </form>
      </div>
      <div className="flabel">내 빙고방</div>
      {rooms === null && <p className="small">빙고방을 불러오고 있어요…</p>}
      {rooms?.length === 0 && <p className="small" style={{ margin: 0 }}>아직 빙고방이 없어요. 새로 만들거나 받은 초대 코드로 참여해 보세요.</p>}
      <div className="bingo-rooms">
        {rooms?.map((room) => (
          <button key={room.id} type="button" className="fb-row" onClick={() => onEnter(room.id)}>
            <span className="fb-meta">
              <span className="tagpill" style={{ padding: "2px 8px" }}>
                {STATUS_TEXT[room.status]}
              </span>
              <span className="small">코드 {room.code}</span>
            </span>
            <span className="fb-title">{room.partner_nickname ? `${room.partner_nickname}님과 데이트 빙고` : "상대를 기다리는 중"}</span>
          </button>
        ))}
      </div>
    </>
  );
}

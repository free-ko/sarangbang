"use client";

import { useState } from "react";
import { Modal, toast } from "@/shared/ui";
import { bingoErrorText, closeBingoRoom } from "./api";
import { BingoCelebration } from "./BingoCelebration";
import { BingoLobby } from "./BingoLobby";
import { BingoPlay } from "./BingoPlay";
import { BingoSetup } from "./BingoSetup";
import { useBingoRoom } from "./useBingoRoom";

function DiceIcon() {
  return (
    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="4" fill="#FFF1DC" />
      <circle cx="8" cy="8" r="1.6" fill="#E8607A" stroke="none" />
      <circle cx="12" cy="12" r="1.6" fill="#E8607A" stroke="none" />
      <circle cx="16" cy="16" r="1.6" fill="#E8607A" stroke="none" />
    </svg>
  );
}

interface IBingoRoomViewProps {
  roomId: string;
  onBack: () => void;
}

function BingoRoomView({ roomId, onBack }: IBingoRoomViewProps) {
  const { data, state, actions } = useBingoRoom(roomId);
  const { room } = data;

  const handleClose = async () => {
    if (!window.confirm("이 빙고방을 정리할까요? 두 사람 모두의 목록에서 사라져요.")) return;
    try {
      await closeBingoRoom(roomId);
      toast("빙고방을 정리했어요");
      onBack();
    } catch (error) {
      toast(bingoErrorText(error));
    }
  };

  if (state.errorMessage && !room) return <p className="err">{state.errorMessage}</p>;
  if (!room) return <p className="small">빙고방을 여는 중이에요…</p>;

  return (
    <>
      <p className="small" style={{ margin: 0 }}>
        {room.partner_nickname ? `${room.my_nickname} ♡ ${room.partner_nickname}` : `${room.my_nickname} · 초대 코드 ${room.code}`}
      </p>
      {room.status === "setup" ? <BingoSetup room={room} isBusy={state.isBusy} onRun={actions.run} /> : <BingoPlay room={room} isBusy={state.isBusy} onRun={actions.run} />}
      <div className="actions">
        <button type="button" className="btn" onClick={onBack}>
          빙고방 목록
        </button>
        <button type="button" className="btn" onClick={handleClose}>
          방 정리하기
        </button>
      </div>
      {data.celebrationLines && <BingoCelebration lines={data.celebrationLines} onDone={actions.dismissCelebration} />}
    </>
  );
}

interface IBingoModalProps {
  onClose: () => void;
}

// [정책]: 둘이서 같은 데이트 목록에 서로 다른 숫자 배치로 3빙고를 겨뤄요. 먼저 3빙고를 만든 사람이 소원을 하나 말해요.
export function BingoModal({ onClose }: IBingoModalProps) {
  const [roomId, setRoomId] = useState<string | null>(null);

  return (
    <Modal title="우리의 데이트 빙고 ♡" sub="25개 데이트를 하나씩 채우고, 3빙고를 먼저 만들면 소원 하나!" icon={<DiceIcon />} isWide onClose={onClose}>
      {roomId ? <BingoRoomView key={roomId} roomId={roomId} onBack={() => setRoomId(null)} /> : <BingoLobby onEnter={setRoomId} />}
    </Modal>
  );
}

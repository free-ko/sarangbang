"use client";

import { useEffect, useState } from "react";
import { Modal, toast } from "@/shared/ui";
import { bingoErrorText, closeBingoRoom, joinBingoRoom } from "./api";
import { BingoCelebration } from "./BingoCelebration";
import { BingoLobby } from "./BingoLobby";
import { BingoPlay } from "./BingoPlay";
import { BingoSetup } from "./BingoSetup";
import { lastRoom, pendingInvite } from "./bingoStorage";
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
  const [isConfirmingClose, setIsConfirmingClose] = useState<boolean>(false);
  const { room } = data;

  const handleClose = async () => {
    try {
      await closeBingoRoom(roomId);
      lastRoom.clear();
      toast("빙고방을 정리했어요");
      onBack();
    } catch (error) {
      toast(bingoErrorText(error));
    }
  };

  useEffect(
    function rememberRoom() {
      if (state.errorMessage && !room) return lastRoom.clear();
      if (room) lastRoom.set(room.id);
    },
    [room, state.errorMessage],
  );

  if (state.errorMessage && !room) {
    return (
      <>
        <p className="err">{state.errorMessage}</p>
        <div className="actions">
          <button type="button" className="btn" onClick={onBack}>
            빙고방 목록으로
          </button>
        </div>
      </>
    );
  }
  if (!room) return <p className="small">빙고방을 여는 중이에요…</p>;

  return (
    <>
      <div className="row-between">
        <span className="bingo-couple">{room.partner_nickname ? `${room.my_nickname} ♡ ${room.partner_nickname}` : `${room.my_nickname} · 상대를 기다리는 중`}</span>
        <button type="button" className="btn small" onClick={onBack}>
          ← 빙고방 목록
        </button>
      </div>
      {room.status === "setup" ? <BingoSetup room={room} isBusy={state.isBusy} onRun={actions.run} /> : <BingoPlay room={room} isBusy={state.isBusy} onRun={actions.run} />}
      {isConfirmingClose ? (
        <div className="bingo-confirm" role="alertdialog" aria-label="빙고방 정리 확인">
          <span>이 빙고방을 정리할까요? 두 사람 모두의 목록에서 사라져요.</span>
          <span style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn small" onClick={() => setIsConfirmingClose(false)}>
              그대로 둘래요
            </button>
            <button type="button" className="btn small primary" onClick={handleClose}>
              정리하기
            </button>
          </span>
        </div>
      ) : (
        <button type="button" className="bingo-link" onClick={() => setIsConfirmingClose(true)}>
          이 빙고방 정리하기
        </button>
      )}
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
  const [isOpening, setIsOpening] = useState<boolean>(true);

  const backToLobby = () => {
    lastRoom.clear();
    setRoomId(null);
  };

  useEffect(function openInvitedOrLastRoom() {
    let isCancelled = false;
    const open = async () => {
      const inviteCode = pendingInvite.get();
      if (inviteCode) {
        pendingInvite.clear();
        try {
          const room = await joinBingoRoom(inviteCode);
          if (isCancelled) return;
          toast(room.is_host ? "내가 만든 빙고방이에요" : `${room.partner_nickname}님의 빙고방에 들어왔어요`);
          setRoomId(room.id);
        } catch (error) {
          toast(bingoErrorText(error));
        }
      } else {
        setRoomId(lastRoom.get());
      }
      if (!isCancelled) setIsOpening(false);
    };
    void open();
    return function cancelOpening() {
      isCancelled = true;
    };
  }, []);

  return (
    <Modal title="우리의 데이트 빙고 ♡" sub="25개 데이트를 하나씩 채우고, 3빙고를 먼저 만들면 소원 하나!" icon={<DiceIcon />} isWide onClose={onClose}>
      {isOpening && <p className="small">빙고방을 여는 중이에요…</p>}
      {!isOpening && roomId && <BingoRoomView key={roomId} roomId={roomId} onBack={backToLobby} />}
      {!isOpening && !roomId && <BingoLobby onEnter={setRoomId} />}
    </Modal>
  );
}

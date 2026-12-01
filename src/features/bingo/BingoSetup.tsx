"use client";

import { useState } from "react";
import { random } from "@/shared/time";
import { toast } from "@/shared/ui";
import { lockBingoBoard, saveBingoBoard, setBingoItems } from "./api";
import { BingoGrid } from "./BingoGrid";
import { orderedLayout, shuffledLayout, swapCells } from "./lines";
import type { IBingoRoom } from "./types";

const ITEM_MAX_LENGTH = 30;

type TSetupStep = "invite" | "items" | "board";

const STEPS: { step: TSetupStep; label: string }[] = [
  { step: "invite", label: "① 초대" },
  { step: "items", label: "② 데이트 목록" },
  { step: "board", label: "③ 내 빙고판" },
];

interface IBingoSetupProps {
  room: IBingoRoom;
  isBusy: boolean;
  onRun: (request: () => Promise<IBingoRoom>) => Promise<boolean>;
}

export function BingoSetup({ room, isBusy, onRun }: IBingoSetupProps) {
  const [step, setStep] = useState<TSetupStep>(room.partner_nickname ? "items" : "invite");
  const [items, setItems] = useState<string[]>(room.items);
  const [layout, setLayout] = useState<number[]>(room.my_layout ?? orderedLayout());
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const isItemsChanged = items.some((item, index) => item !== room.items[index]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      toast("초대 코드를 복사했어요");
    } catch {
      toast(`초대 코드는 ${room.code}예요`);
    }
  };

  const handleItemChange = (index: number, value: string) => {
    setItems((previousItems) => previousItems.map((item, itemIndex) => (itemIndex === index ? value : item)));
  };

  const handleSaveItems = async () => {
    const isSaved = await onRun(() => setBingoItems(room.id, items));
    if (isSaved) toast("데이트 목록을 저장했어요. 상대 화면에도 같이 보여요");
  };

  const handleCellClick = (cellIndex: number) => {
    if (selectedCell === null) return setSelectedCell(cellIndex);
    setLayout((previousLayout) => swapCells(previousLayout, { from: selectedCell, to: cellIndex }));
    setSelectedCell(null);
  };

  const handleLock = async () => {
    if (isItemsChanged) return toast("데이트 목록을 먼저 저장해 주세요");
    if (!window.confirm("빙고판을 잠글까요? 잠그면 배치를 바꿀 수 없어요.")) return;
    const isSaved = await onRun(() => saveBingoBoard(room.id, layout));
    if (!isSaved) return;
    const isLocked = await onRun(() => lockBingoBoard(room.id));
    if (isLocked) toast("빙고판을 잠갔어요");
  };

  if (room.is_my_locked) {
    return (
      <div className="bingo-waiting">
        <p className="bingo-waiting-title">내 빙고판을 잠갔어요 🔒</p>
        <p className="small" style={{ margin: 0 }}>
          {room.partner_nickname ? `${room.partner_nickname}님이 빙고판을 잠그면 서로의 판이 공개되고 게임이 시작돼요.` : `상대가 초대 코드 ${room.code}로 들어오면 게임을 준비할 수 있어요.`}
        </p>
        <BingoGrid layout={room.my_layout ?? layout} items={room.items} checked={[]} />
      </div>
    );
  }

  return (
    <>
      <div className="chips" role="tablist">
        {STEPS.map((option) => (
          <button key={option.step} type="button" role="tab" className={`chip${option.step === step ? " on" : ""}`} aria-selected={option.step === step} onClick={() => setStep(option.step)}>
            {option.label}
          </button>
        ))}
      </div>

      {step === "invite" && (
        <div className="bingo-invite">
          <p className="small" style={{ margin: 0 }}>
            상대에게 초대 코드를 알려 주세요. 상대는 보드게임방 빙고 테이블에서 코드를 적으면 들어와요.
          </p>
          <button type="button" className="bingo-code" onClick={handleCopyCode} aria-label={`초대 코드 ${room.code} 복사하기`}>
            {room.code}
          </button>
          <p className="small" style={{ margin: 0 }}>
            {room.partner_nickname ? `✅ ${room.partner_nickname}님이 들어왔어요` : "⏳ 상대가 들어오기를 기다리고 있어요"}
          </p>
          <button type="button" className="btn primary" onClick={() => setStep("items")}>
            데이트 목록 정하러 가기
          </button>
        </div>
      )}

      {step === "items" && (
        <>
          <p className="small" style={{ margin: 0 }}>
            두 사람이 같은 목록을 써요. 번호가 같으면 같은 데이트예요. 둘 다 빙고판을 잠그기 전까지 고칠 수 있어요.
          </p>
          <ol className="bingo-items">
            {items.map((item, index) => (
              <li key={index}>
                <span className="bingo-no">{String(index + 1).padStart(2, "0")}</span>
                <input className="fb-input" aria-label={`${index + 1}번 데이트`} maxLength={ITEM_MAX_LENGTH} value={item} onChange={(event) => handleItemChange(index, event.target.value)} />
              </li>
            ))}
          </ol>
          <div className="actions">
            <button type="button" className="btn" onClick={() => setItems(room.items)} disabled={!isItemsChanged}>
              되돌리기
            </button>
            <button type="button" className="btn primary" onClick={handleSaveItems} disabled={isBusy || !isItemsChanged}>
              목록 저장하기
            </button>
          </div>
        </>
      )}

      {step === "board" && (
        <>
          <p className="small" style={{ margin: 0 }}>
            칸 두 개를 차례로 누르면 자리가 바뀌어요. 내 배치는 상대에게 보이지 않아요.
          </p>
          <BingoGrid layout={layout} items={items} checked={[]} selectedCell={selectedCell} isInteractive onCellClick={handleCellClick} />
          <div className="actions">
            <button type="button" className="btn" onClick={() => setLayout(shuffledLayout(random))}>
              🔀 무작위 섞기
            </button>
            <button type="button" className="btn" onClick={() => setLayout(orderedLayout())}>
              순서대로
            </button>
            <button type="button" className="btn primary" onClick={handleLock} disabled={isBusy}>
              🔒 빙고판 잠그기
            </button>
          </div>
        </>
      )}
    </>
  );
}

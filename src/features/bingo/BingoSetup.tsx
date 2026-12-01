"use client";

import { useState } from "react";
import { random } from "@/shared/time";
import { toast } from "@/shared/ui";
import { lockBingoBoard, saveBingoBoard, setBingoItems } from "./api";
import { BingoGrid } from "./BingoGrid";
import { BingoInvite } from "./BingoInvite";
import { orderedLayout, shuffledLayout, swapCells } from "./lines";
import type { IBingoRoom } from "./types";

const ITEM_MAX_LENGTH = 30;

type TSetupStep = "invite" | "items" | "board";

interface IBingoSetupProps {
  room: IBingoRoom;
  isBusy: boolean;
  onRun: (request: () => Promise<IBingoRoom>) => Promise<boolean>;
}

export function BingoSetup({ room, isBusy, onRun }: IBingoSetupProps) {
  const [step, setStep] = useState<TSetupStep>(room.partner_nickname ? "items" : "invite");
  const [items, setItems] = useState<string[]>(room.items);
  const [isItemsConfirmed, setIsItemsConfirmed] = useState<boolean>(false);
  const [isEditingItems, setIsEditingItems] = useState<boolean>(false);
  const [layout, setLayout] = useState<number[]>(room.my_layout ?? orderedLayout());
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [isConfirmingLock, setIsConfirmingLock] = useState<boolean>(false);
  const isItemsChanged = items.some((item, index) => item !== room.items[index]);
  const steps: { step: TSetupStep; label: string; isDone: boolean }[] = [
    { step: "invite", label: "초대", isDone: !!room.partner_nickname },
    { step: "items", label: "데이트 목록", isDone: isItemsConfirmed && !isItemsChanged },
    { step: "board", label: "내 빙고판", isDone: room.is_my_locked },
  ];

  const saveItemsIfChanged = async () => {
    if (!isItemsChanged) return true;
    return onRun(() => setBingoItems(room.id, items));
  };

  const handleItemChange = (index: number, value: string) => {
    setItems((previousItems) => previousItems.map((item, itemIndex) => (itemIndex === index ? value : item)));
  };

  const handleConfirmItems = async () => {
    const isSaved = await saveItemsIfChanged();
    if (!isSaved) return;
    if (isItemsChanged) toast("데이트 목록을 저장했어요. 상대 화면에도 같이 보여요");
    setIsEditingItems(false);
    setIsItemsConfirmed(true);
    setStep("board");
  };

  const handleCellClick = (cellIndex: number) => {
    if (selectedCell === null) return setSelectedCell(cellIndex);
    if (selectedCell !== cellIndex) setLayout((previousLayout) => swapCells(previousLayout, { from: selectedCell, to: cellIndex }));
    setSelectedCell(null);
  };

  const handleLock = async () => {
    setIsConfirmingLock(false);
    if (!(await saveItemsIfChanged())) return;
    if (!(await onRun(() => saveBingoBoard(room.id, layout)))) return;
    if (await onRun(() => lockBingoBoard(room.id))) toast("빙고판을 잠갔어요 🔒");
  };

  if (room.is_my_locked) {
    return (
      <div className="bingo-waiting">
        {!room.partner_nickname && <BingoInvite code={room.code} partnerNickname={null} />}
        {room.partner_nickname && (
          <p className="bingo-waiting-title">
            {room.partner_nickname}님이 빙고판을 짜고 있어요<span className="bingo-dots" aria-hidden="true" />
          </p>
        )}
        <p className="small" style={{ margin: 0 }}>
          둘 다 잠그면 서로의 판이 공개되고 게임이 시작돼요.
        </p>
        <BingoGrid layout={room.my_layout ?? layout} items={room.items} checked={[]} isCompact />
      </div>
    );
  }

  return (
    <>
      <ol className="bingo-steps">
        {steps.map((option, index) => (
          <li key={option.step}>
            <button type="button" className={`bingo-step${option.step === step ? " on" : ""}${option.isDone ? " done" : ""}`} aria-current={option.step === step ? "step" : undefined} onClick={() => setStep(option.step)}>
              <span className="bingo-step-no">{option.isDone ? "✓" : index + 1}</span>
              {option.label}
            </button>
          </li>
        ))}
      </ol>

      {step === "invite" && (
        <>
          <BingoInvite code={room.code} partnerNickname={room.partner_nickname} />
          <div className="actions">
            <button type="button" className={`btn${room.partner_nickname ? " primary" : ""}`} onClick={() => setStep("items")}>
              {room.partner_nickname ? "데이트 목록 정하러 가기 →" : "기다리는 동안 목록 먼저 보기 →"}
            </button>
          </div>
        </>
      )}

      {step === "items" && (
        <>
          <div className="row-between">
            <span className="small">둘이 같이 쓰는 데이트 25개예요</span>
            {!isEditingItems && (
              <button type="button" className="btn small" onClick={() => setIsEditingItems(true)}>
                ✏️ 고치기
              </button>
            )}
          </div>
          <ol className={`bingo-items${isEditingItems ? " editing" : ""}`}>
            {items.map((item, index) => (
              <li key={index}>
                <span className="bingo-item-no">{index + 1}</span>
                {isEditingItems ? (
                  <input aria-label={`${index + 1}번 데이트`} maxLength={ITEM_MAX_LENGTH} value={item} onChange={(event) => handleItemChange(index, event.target.value)} />
                ) : (
                  <span className="bingo-item-text">{item}</span>
                )}
              </li>
            ))}
          </ol>
          <div className="actions">
            {isEditingItems && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setItems(room.items);
                  setIsEditingItems(false);
                }}
              >
                취소
              </button>
            )}
            <button type="button" className="btn primary" onClick={handleConfirmItems} disabled={isBusy}>
              {isItemsChanged ? "저장하고 빙고판 짜기 →" : "이 목록으로 할게요 →"}
            </button>
          </div>
        </>
      )}

      {step === "board" && (
        <>
          <p className="small" style={{ margin: 0 }}>
            {selectedCell === null ? "두 칸을 차례로 누르면 자리가 바뀌어요 · 내 배치는 비밀이에요" : "바꿀 칸을 하나 더 눌러요"}
          </p>
          <BingoGrid layout={layout} items={items} checked={[]} selectedCell={selectedCell} isInteractive onCellClick={handleCellClick} />
          {isConfirmingLock ? (
            <div className="bingo-confirm" role="alertdialog" aria-label="빙고판 잠금 확인">
              <span>이대로 잠글까요? 잠그면 배치를 바꿀 수 없어요.</span>
              <span style={{ display: "flex", gap: 8 }}>
                <button type="button" className="btn small" onClick={() => setIsConfirmingLock(false)}>
                  다시 볼래요
                </button>
                <button type="button" className="btn small primary" onClick={handleLock} disabled={isBusy}>
                  🔒 잠그기
                </button>
              </span>
            </div>
          ) : (
            <div className="actions">
              <button type="button" className="btn" onClick={() => setLayout(shuffledLayout(random))}>
                🔀 섞기
              </button>
              <button type="button" className="btn" onClick={() => setLayout(orderedLayout())}>
                순서대로
              </button>
              <button type="button" className="btn primary" onClick={() => setIsConfirmingLock(true)}>
                다 짰어요
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}

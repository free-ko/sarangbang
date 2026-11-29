"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { XIcon } from "./icons";

interface IModalProps {
  title: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  wide?: boolean;
  dark?: boolean;
  /** 배경을 거의 어둡게 하지 않고 화면 아래쪽에 붙는 창 (둘만의 자리 · 영화관) */
  soft?: boolean;
  /** 닫기 (확인이 끝난 뒤) */
  onClose: () => void;
  /** 쓰던 내용이 있으면 true. 닫기 전에 "창을 닫을까요?"를 물어요 (US-11) */
  isDirty?: () => boolean;
  /** false면 머리글을 그리지 않아요 (레벨업 창처럼 직접 그릴 때) */
  header?: boolean;
  children: ReactNode;
}

/** 연습 버전 openModal()과 같은 모양의 창이에요. 열릴 때 첫 입력칸이나 버튼으로 포커스를 옮겨요. */
export function Modal({ title, sub, icon, wide, dark, soft, onClose, isDirty, header = true, children }: IModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [confirming, setConfirming] = useState(false);

  const requestClose = useRef<() => void>(() => {});
  useEffect(() => {
    requestClose.current = () => {
      if (!confirming && isDirty?.()) {
        setConfirming(true);
        panelRef.current?.scrollTo({ top: 0 });
        return;
      }
      onClose();
    };
  });

  useEffect(() => {
    const first = panelRef.current?.querySelector<HTMLElement>("textarea, .x, button");
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className={soft ? "modal soft" : "modal"}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) requestClose.current();
      }}
    >
      <div
        ref={panelRef}
        className={`panel${wide ? " wide" : ""}${dark ? " dark" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : undefined}
      >
        {confirming && (
          <div className="confirm" role="alert">
            <span>쓰던 내용은 임시로 저장해 뒀어요. 창을 닫을까요?</span>
            <button
              type="button"
              className="btn small"
              autoFocus
              onClick={() => {
                setConfirming(false);
                panelRef.current?.querySelector("textarea")?.focus();
              }}
            >
              계속 쓰기
            </button>
            <button type="button" className="btn small primary" onClick={onClose}>
              닫기
            </button>
          </div>
        )}
        {header && (
          <div className="mhead">
            {icon}
            <div className="grow">
              <h2>{title}</h2>
              {sub && <p>{sub}</p>}
            </div>
            <span className="esc">ESC</span>
            <button type="button" className="x" aria-label="닫기" onClick={() => requestClose.current()}>
              <XIcon />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

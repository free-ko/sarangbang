"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { XIcon } from "./icons";

const INITIAL_FOCUS_SELECTOR = "textarea, .x, button";

interface IModalProps {
  title: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  isWide?: boolean;
  isDark?: boolean;
  isSoft?: boolean;
  onClose: () => void;
  isDirty?: () => boolean;
  hasHeader?: boolean;
  children: ReactNode;
}

export function Modal({ title, sub, icon, isWide, isDark, isSoft, onClose, isDirty, hasHeader = true, children }: IModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const requestCloseRef = useRef<() => void>(() => {});

  const handleBackdropPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) requestCloseRef.current();
  };

  const handleContinueWritingClick = () => {
    setIsConfirming(false);
    panelRef.current?.querySelector("textarea")?.focus();
  };

  useEffect(function syncRequestClose() {
    requestCloseRef.current = function requestClose() {
      if (!isConfirming && isDirty?.()) {
        setIsConfirming(true);
        panelRef.current?.scrollTo({ top: 0 });
        return;
      }
      onClose();
    };
  });

  useEffect(function focusFirstAndListenEscape() {
    const firstFocusable = panelRef.current?.querySelector<HTMLElement>(INITIAL_FOCUS_SELECTOR);
    firstFocusable?.focus({ preventScroll: true });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      requestCloseRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    return function stopListeningEscape() {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className={isSoft ? "modal soft" : "modal"} onPointerDown={handleBackdropPointerDown}>
      <div
        ref={panelRef}
        className={`panel${isWide ? " wide" : ""}${isDark ? " dark" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : undefined}
      >
        {isConfirming && (
          <div className="confirm" role="alert">
            <span>쓰던 내용은 임시로 저장해 뒀어요. 창을 닫을까요?</span>
            <button type="button" className="btn small" autoFocus onClick={handleContinueWritingClick}>
              계속 쓰기
            </button>
            <button type="button" className="btn small primary" onClick={onClose}>
              닫기
            </button>
          </div>
        )}
        {hasHeader && (
          <div className="mhead">
            {icon}
            <div className="grow">
              <h2>{title}</h2>
              {sub && <p>{sub}</p>}
            </div>
            <span className="esc">ESC</span>
            <button type="button" className="x" aria-label="닫기" onClick={() => requestCloseRef.current()}>
              <XIcon />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

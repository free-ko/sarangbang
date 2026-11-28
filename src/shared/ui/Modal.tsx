"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { XIcon } from "./icons";

type Props = {
  title: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  wide?: boolean;
  dark?: boolean;
  /** 닫기 요청 (ESC, 바깥 클릭, X 버튼) */
  onClose: () => void;
  /** false면 머리글을 그리지 않아요 (레벨업 창처럼 직접 그릴 때) */
  header?: boolean;
  children: ReactNode;
};

/** 연습 버전 openModal()과 같은 모양의 창이에요. 열릴 때 첫 입력칸이나 버튼으로 포커스를 옮겨요. */
export function Modal({ title, sub, icon, wide, dark, onClose, header = true, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const first = panelRef.current?.querySelector<HTMLElement>("textarea, .x, button");
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className="modal"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className={`panel${wide ? " wide" : ""}${dark ? " dark" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : undefined}
      >
        {header && (
          <div className="mhead">
            {icon}
            <div className="grow">
              <h2>{title}</h2>
              {sub && <p>{sub}</p>}
            </div>
            <span className="esc">ESC</span>
            <button type="button" className="x" aria-label="닫기" onClick={onClose}>
              <XIcon />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

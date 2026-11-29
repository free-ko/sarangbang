"use client";

import { useEffect, useRef, useState } from "react";
import { HeartIcon } from "./icons";

// 어디서든 toast("…")로 부를 수 있게 작은 구독 목록을 둬요.
type TListener = (message: string) => void;
const listeners = new Set<TListener>();

export function toast(message: string) {
  listeners.forEach((l) => l(message));
}

export function Toaster() {
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);
  const timer = useRef<number>(0);

  useEffect(() => {
    const listener: TListener = (m) => {
      setMessage(m);
      setShow(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setShow(false), 2600);
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className={`toast${show ? " show" : ""}`} role="status">
      {message && <HeartIcon size={18} />}
      <span>{message}</span>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { HeartIcon } from "./icons";

const TOAST_VISIBLE_MS = 2600;

type TToastListener = (message: string) => void;
const toastListeners = new Set<TToastListener>();

export function toast(message: string) {
  toastListeners.forEach((listener) => listener(message));
}

export function Toaster() {
  const [message, setMessage] = useState<string>("");
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const hideTimerRef = useRef<number>(0);

  useEffect(function subscribeToToasts() {
    const showToast: TToastListener = (nextMessage) => {
      setMessage(nextMessage);
      setIsVisible(true);
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = window.setTimeout(() => setIsVisible(false), TOAST_VISIBLE_MS);
    };
    toastListeners.add(showToast);
    return function unsubscribeFromToasts() {
      toastListeners.delete(showToast);
      window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  return (
    <div className={`toast${isVisible ? " show" : ""}`} role="status">
      {message && <HeartIcon size={18} />}
      <span>{message}</span>
    </div>
  );
}

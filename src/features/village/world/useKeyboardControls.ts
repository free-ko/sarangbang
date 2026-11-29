"use client";

import { useEffect, type RefObject } from "react";
import { useLatestRef } from "@/shared/hooks";
import type { THotbarKey } from "../hud";
import type { TDir } from "./useGameLoop";

const KEYMAP: Record<string, TDir> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  a: "left",
  d: "right",
  w: "up",
  s: "down",
  A: "left",
  D: "right",
  W: "up",
  S: "down",
};
const HOTBAR_KEYS: readonly string[] = ["1", "2", "3", "4", "5", "6", "7"];
const TYPING_TAGS: readonly string[] = ["INPUT", "TEXTAREA", "SELECT"];

interface IUseKeyboardControlsParams {
  stageRef: RefObject<HTMLDivElement | null>;
  keysRef: RefObject<Record<TDir, boolean>>;
  isBlocked: () => boolean;
  isTransiting: () => boolean;
  onInteract: () => void;
  onHotbar: (key: THotbarKey) => void;
  onOpenChat: () => void;
  onBlur: () => void;
}

export function useKeyboardControls(params: IUseKeyboardControlsParams) {
  const paramsRef = useLatestRef(params);

  useEffect(
    function listenKeyboard() {
      const handleKeyDown = (event: KeyboardEvent) => {
        const { stageRef, keysRef, isBlocked, isTransiting, onInteract, onHotbar, onOpenChat } = paramsRef.current;
        const target = event.target as HTMLElement | null;
        const isTyping = !!target && TYPING_TAGS.includes(target.tagName);
        if (isTyping || isBlocked()) return;
        const direction = KEYMAP[event.key];
        if (direction) {
          keysRef.current[direction] = true;
          event.preventDefault();
          return;
        }
        const isButton = target?.tagName === "BUTTON";
        if (event.key === " " || event.code === "Space") {
          if (isButton && target !== stageRef.current) return;
          event.preventDefault();
          if (!event.repeat && !isTransiting()) onInteract();
          return;
        }
        if (event.key === "Enter") {
          if (isButton) return;
          event.preventDefault();
          onOpenChat();
          return;
        }
        if (HOTBAR_KEYS.includes(event.key) && !isTransiting()) {
          event.preventDefault();
          onHotbar(event.key as THotbarKey);
        }
      };
      const handleKeyUp = (event: KeyboardEvent) => {
        const direction = KEYMAP[event.key];
        if (direction) paramsRef.current.keysRef.current[direction] = false;
      };
      const handleBlur = () => paramsRef.current.onBlur();
      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("keyup", handleKeyUp);
      window.addEventListener("blur", handleBlur);
      return function stopListeningKeyboard() {
        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("keyup", handleKeyUp);
        window.removeEventListener("blur", handleBlur);
      };
    },
    [paramsRef],
  );
}

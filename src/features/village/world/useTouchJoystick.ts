"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { perfMs } from "@/shared/time";

const DRAG_START_PX = 12;
const KNOB_RADIUS_PX = 40;
const TAP_MAX_MS = 350;
const INTERACTIVE_SELECTOR = "input,button,a,textarea,select";

interface ITouchStart {
  pointerId: number;
  x: number;
  y: number;
  startedAt: number;
  isDragging: boolean;
}

interface IUseTouchJoystickParams {
  stageRef: RefObject<HTMLDivElement | null>;
  joystickRef: RefObject<HTMLDivElement | null>;
  knobRef: RefObject<HTMLDivElement | null>;
  canStart: () => boolean;
  onAxis: (axisX: number, axisY: number) => void;
  onTap: () => void;
  onFocus: () => void;
}

export function useTouchJoystick({ stageRef, joystickRef, knobRef, canStart, onAxis, onTap, onFocus }: IUseTouchJoystickParams) {
  const [isTouchScreen, setIsTouchScreen] = useState<boolean>(false);
  const touchRef = useRef<ITouchStart | null>(null);

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const touch = touchRef.current;
    if (!touch || touch.pointerId !== event.pointerId) return;
    touchRef.current = null;
    if (joystickRef.current) joystickRef.current.hidden = true;
    onAxis(0, 0);
    const isTap = event.type === "pointerup" && !touch.isDragging && perfMs() - touch.startedAt < TAP_MAX_MS;
    if (isTap) onTap();
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest(INTERACTIVE_SELECTOR)) return;
    onFocus();
    if (event.pointerType !== "touch" || !canStart()) return;
    const stage = stageRef.current;
    if (!stage) return;
    touchRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, startedAt: perfMs(), isDragging: false };
    try {
      stage.setPointerCapture(event.pointerId);
    } catch {
      // [라이브러리]: 일부 브라우저는 캡처를 거부해요. 그래도 pointerup에서 멈춰요.
    }
    const stageRect = stage.getBoundingClientRect();
    const joystick = joystickRef.current;
    if (joystick) {
      joystick.style.left = `${event.clientX - stageRect.left}px`;
      joystick.style.top = `${event.clientY - stageRect.top}px`;
      joystick.hidden = false;
    }
    if (knobRef.current) knobRef.current.style.transform = "";
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const touch = touchRef.current;
    if (!touch || touch.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - touch.x;
    const deltaY = event.clientY - touch.y;
    const distance = Math.hypot(deltaX, deltaY);
    if (distance > DRAG_START_PX) touch.isDragging = true;
    if (!touch.isDragging) return;
    const knobScale = Math.min(distance, KNOB_RADIUS_PX) / distance;
    if (knobRef.current) knobRef.current.style.transform = `translate(${deltaX * knobScale}px,${deltaY * knobScale}px)`;
    onAxis(deltaX / distance, deltaY / distance);
  };

  useEffect(function detectTouchScreen() {
    const coarseQuery = window.matchMedia("(pointer: coarse)");
    const update = () => setIsTouchScreen(coarseQuery.matches);
    const firstTimerId = window.setTimeout(update, 0);
    coarseQuery.addEventListener("change", update);
    return function stopDetectingTouchScreen() {
      window.clearTimeout(firstTimerId);
      coarseQuery.removeEventListener("change", update);
    };
  }, []);

  return {
    data: { isTouchScreen },
    actions: {
      pointerHandlers: {
        onPointerDown: handlePointerDown,
        onPointerMove: handlePointerMove,
        onPointerUp: handlePointerEnd,
        onPointerCancel: handlePointerEnd,
      },
    },
  };
}

"use client";

import type { CSSProperties } from "react";
import type { IPoint } from "@/entities/scene";

const SHADE_CENTER_LIFT_PX = 20;
const LOCK_LIFT_PX = 140;

interface IRoomShadeProps {
  spot: IPoint;
}

export function RoomShade({ spot }: IRoomShadeProps) {
  return (
    <>
      <div className="room-shade" style={{ "--cx": `${spot.x}px`, "--cy": `${spot.y - SHADE_CENTER_LIFT_PX}px` } as CSSProperties} />
      <div className="room-lock" style={{ left: spot.x, top: spot.y - LOCK_LIFT_PX }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" aria-hidden="true">
          <rect x="5" y="10" width="14" height="10" rx="2" fill="#FFD27A" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
        둘만의 자리
      </div>
    </>
  );
}

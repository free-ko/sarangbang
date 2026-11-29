"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { COMPACT_WIDTH, WORLD_W } from "@/entities/scene";

export interface ICamera {
  isCompact: boolean;
  width: number;
  height: number;
}

interface IUseStageFitParams {
  stageRef: RefObject<HTMLDivElement | null>;
  worldRef: RefObject<HTMLDivElement | null>;
}

export function useStageFit({ stageRef, worldRef }: IUseStageFitParams) {
  const [isCompact, setIsCompact] = useState<boolean>(false);
  const cameraRef = useRef<ICamera>({ isCompact: false, width: 0, height: 0 });

  useEffect(
    function fitWorldToStage() {
      const stage = stageRef.current;
      const world = worldRef.current;
      if (!stage || !world) return;
      const fit = () => {
        const width = stage.clientWidth;
        const nextIsCompact = width < COMPACT_WIDTH;
        cameraRef.current = { isCompact: nextIsCompact, width, height: stage.clientHeight };
        // [주의]: 좁은 화면은 게임 루프가 카메라로 transform을 덮어써요. 여기서 scale을 걸면 화면이 두 번 줄어요.
        if (!nextIsCompact) world.style.transform = `scale(${width / WORLD_W})`;
        setIsCompact(nextIsCompact);
      };
      const observer = new ResizeObserver(fit);
      observer.observe(stage);
      fit();
      return function stopObservingStage() {
        observer.disconnect();
      };
    },
    [stageRef, worldRef],
  );

  useEffect(
    function markBodyCompact() {
      document.body.classList.toggle("compact", isCompact);
      return function clearBodyCompact() {
        document.body.classList.remove("compact");
      };
    },
    [isCompact],
  );

  return { data: { isCompact, cameraRef } };
}

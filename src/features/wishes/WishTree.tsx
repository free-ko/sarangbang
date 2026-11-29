"use client";

import { useEffect, useState } from "react";
import { treeStage, type IWish } from "./wishes";

const TREE_CENTER_X = 640;
const TREE_BASE_Y = 588;
// [주의]: 가장 큰 높이에서도 꼭대기가 카페와 영화관 문(y 354)보다 아래에 있어요. 높이를 키우면 트리가 문을 가려요.
const TREE_HEIGHTS_BY_STAGE = [120, 150, 180, 210, 236];
const TREE_WIDTH_RATIO = 0.64;
// [정책]: 트리에는 최근 소원 60개만 장식으로 걸고, 나머지는 소원 창 목록에서 봐요.
export const MAX_ORNAMENTS = 60;
// [주의]: 건물(z 340대)보다 크고 캐릭터(z 352 이상)보다 작아야 해요. 352 이상으로 올리면 트리 뒤를 지나는 캐릭터가 가려져요.
const TREE_Z_INDEX = 360;

const ORNAMENT_TOP_RATIO = 0.2;
const ORNAMENT_DEPTH_RATIO = 0.76;
const ORNAMENT_MIN_SPREAD_COUNT = 30;
const ORNAMENT_WIDTH_RATIO = 0.82;
const GOLDEN_RATIO_FRACTION = 0.6180339887;

const TIER_INDEXES = [0, 1, 2, 3];
const TIER_WAVE_COUNT = 5;
const TIER_WAVE_DEPTH = 12;

const GARLAND_START_RATIOS = [0.28, 0.5, 0.72];
const GARLAND_DROP_RATIO = 0.16;
const GARLAND_WIDTH_RATIO = 0.95;
const GARLAND_SAG = 26;
const GARLAND_BULB_COUNT = 7;
const GARLAND_BULB_COLORS = ["#FFF3B0", "#FF9FB0", "#A9C8FF"];

const GARLAND_MIN_STAGE = 1;
const FULL_GARLAND_STAGE = 3;
const STAR_LIT_MIN_STAGE = 2;
const GIFT_MIN_STAGE = 1;
const BUBBLE_INTERVAL_MS = 4500;

const GIFT_BOXES = [
  [TREE_CENTER_X - 128, 26, "#6C8FD9"],
  [TREE_CENTER_X - 96, 34, "#E8607A"],
  [TREE_CENTER_X + 70, 30, "#7DBB6A"],
  [TREE_CENTER_X + 104, 24, "#A77BD9"],
] as const;

interface IPoint {
  x: number;
  y: number;
}

const getTreeHalfWidth = (treeHeight: number) => treeHeight * TREE_WIDTH_RATIO;

interface IGetOrnamentSlotParams {
  index: number;
  count: number;
  treeHeight: number;
}

function getOrnamentSlot({ index, count, treeHeight }: IGetOrnamentSlotParams): IPoint {
  const treeTop = TREE_BASE_Y - treeHeight;
  const depthRatio = ORNAMENT_TOP_RATIO + ORNAMENT_DEPTH_RATIO * Math.sqrt((index + 0.5) / Math.max(count, ORNAMENT_MIN_SPREAD_COUNT));
  const halfSpan = getTreeHalfWidth(treeHeight) * depthRatio * ORNAMENT_WIDTH_RATIO;
  const horizontalSpread = ((index * GOLDEN_RATIO_FRACTION) % 1) * 2 - 1;
  return { x: TREE_CENTER_X + horizontalSpread * halfSpan, y: treeTop + depthRatio * treeHeight };
}

interface IGetTierPathParams {
  apexY: number;
  baseY: number;
  halfWidth: number;
}

function getTierPath({ apexY, baseY, halfWidth }: IGetTierPathParams) {
  const waveWidth = (halfWidth * 2) / TIER_WAVE_COUNT;
  let pathData = `M${TREE_CENTER_X} ${apexY} L${TREE_CENTER_X + halfWidth} ${baseY}`;
  for (let i = 0; i < TIER_WAVE_COUNT; i++) {
    const waveStartX = TREE_CENTER_X + halfWidth - waveWidth * i;
    pathData += ` Q${waveStartX - waveWidth / 2} ${baseY + TIER_WAVE_DEPTH} ${waveStartX - waveWidth} ${baseY}`;
  }
  return `${pathData} Z`;
}

interface IGarlandCurve {
  start: IPoint;
  control: IPoint;
  end: IPoint;
}

function getGarlandCurve(treeHeight: number, startRatio: number): IGarlandCurve {
  const treeTop = TREE_BASE_Y - treeHeight;
  const endRatio = startRatio + GARLAND_DROP_RATIO;
  const startY = treeTop + treeHeight * startRatio;
  const endY = treeTop + treeHeight * endRatio;
  const startHalfWidth = getTreeHalfWidth(treeHeight) * startRatio * GARLAND_WIDTH_RATIO;
  const endHalfWidth = getTreeHalfWidth(treeHeight) * endRatio * GARLAND_WIDTH_RATIO;
  return {
    start: { x: TREE_CENTER_X - startHalfWidth, y: startY },
    control: { x: TREE_CENTER_X, y: (startY + endY) / 2 + GARLAND_SAG },
    end: { x: TREE_CENTER_X + endHalfWidth, y: endY },
  };
}

const toGarlandPath = ({ start, control, end }: IGarlandCurve) => `M${start.x} ${start.y} Q${control.x} ${control.y} ${end.x} ${end.y}`;

function getPointOnCurve({ start, control, end }: IGarlandCurve, progress: number): IPoint {
  const remaining = 1 - progress;
  return {
    x: remaining * remaining * start.x + 2 * remaining * progress * control.x + progress * progress * end.x,
    y: remaining * remaining * start.y + 2 * remaining * progress * control.y + progress * progress * end.y,
  };
}

interface IWishTreeProps {
  wishes: IWish[];
  total: number;
  isFestive?: boolean;
}

export function WishTree({ wishes: allWishes, total, isFestive = false }: IWishTreeProps) {
  const [shownWishIndex, setShownWishIndex] = useState<number | null>(null);
  const wishes = allWishes.slice(-MAX_ORNAMENTS);
  const stage = treeStage(total);
  const treeHeight = TREE_HEIGHTS_BY_STAGE[stage.index];
  const treeTop = TREE_BASE_Y - treeHeight;
  const garlandCount = stage.index >= FULL_GARLAND_STAGE ? 3 : 2;
  const shownWish = shownWishIndex !== null ? wishes[shownWishIndex] : undefined;
  const bubblePosition = shownWishIndex !== null && shownWish ? getOrnamentSlot({ index: shownWishIndex, count: wishes.length, treeHeight }) : null;

  useEffect(
    function showRandomWishBubble() {
      if (!wishes.length) return;
      const intervalId = window.setInterval(function pickRandomWish() {
        setShownWishIndex(Math.floor(Math.random() * wishes.length));
      }, BUBBLE_INTERVAL_MS);
      return function stopWishBubble() {
        window.clearInterval(intervalId);
      };
    },
    [wishes.length],
  );

  return (
    <>
      <svg className="abs" style={{ left: 0, top: 0, zIndex: TREE_Z_INDEX, pointerEvents: "none" }} width="1280" height="640" viewBox="0 0 1280 640" aria-hidden="true">
        <rect x={TREE_CENTER_X - 22} y={TREE_BASE_Y - 8} width="44" height="34" fill="#9A6B45" stroke="#2B2A33" strokeWidth="3" />
        <path d={`M${TREE_CENTER_X - 52} ${TREE_BASE_Y + 18} h104 l-10 34 h-84 z`} fill="#C8405E" stroke="#2B2A33" strokeWidth="3" strokeLinejoin="round" />
        <rect x={TREE_CENTER_X - 58} y={TREE_BASE_Y + 12} width="116" height="12" rx="4" fill="#FFD27A" stroke="#2B2A33" strokeWidth="2.5" />
        {TIER_INDEXES.map((tierIndex) => (
          <path
            key={tierIndex}
            d={getTierPath({
              apexY: treeTop + tierIndex * treeHeight * 0.19,
              baseY: treeTop + treeHeight * (0.34 + tierIndex * 0.22),
              halfWidth: getTreeHalfWidth(treeHeight) * (0.42 + tierIndex * 0.19),
            })}
            fill={tierIndex % 2 ? "#3E8E5A" : "#4FA266"}
            stroke="#2B2A33"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        ))}
        {stage.index >= GARLAND_MIN_STAGE &&
          GARLAND_START_RATIOS.slice(0, garlandCount).map((startRatio) => {
            const garlandCurve = getGarlandCurve(treeHeight, startRatio);
            return (
              <g key={startRatio}>
                <path d={toGarlandPath(garlandCurve)} fill="none" stroke="#FFD27A" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
                {Array.from({ length: GARLAND_BULB_COUNT }, (_, bulbIndex) => {
                  const bulb = getPointOnCurve(garlandCurve, (bulbIndex + 0.5) / GARLAND_BULB_COUNT);
                  return (
                    <circle
                      key={bulbIndex}
                      className="tree-light"
                      style={{ animationDelay: `${(bulbIndex % 3) * 0.45}s` }}
                      cx={bulb.x}
                      cy={bulb.y}
                      r="4.5"
                      fill={GARLAND_BULB_COLORS[bulbIndex % GARLAND_BULB_COLORS.length]}
                      stroke="#2B2A33"
                      strokeWidth="1"
                    />
                  );
                })}
              </g>
            );
          })}
        <g className={stage.index >= STAR_LIT_MIN_STAGE ? "tree-star on" : "tree-star"}>
          <path
            d={`M${TREE_CENTER_X} ${treeTop - 30} l9 19 l21 3 l-15 14 l4 21 l-19 -10 l-19 10 l4 -21 l-15 -14 l21 -3 z`}
            fill="#FFD27A"
            stroke="#2B2A33"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
        {stage.index >= GIFT_MIN_STAGE &&
          GIFT_BOXES.slice(0, stage.index + 1).map(([x, size, boxColor], index) => (
            <g key={index}>
              <rect x={x} y={TREE_BASE_Y + 52 - size} width={size} height={size} rx="3" fill={boxColor} stroke="#2B2A33" strokeWidth="2.5" />
              <rect x={x + size / 2 - 3} y={TREE_BASE_Y + 52 - size} width="6" height={size} fill="#FFD27A" />
              <path d={`M${x + size / 2} ${TREE_BASE_Y + 52 - size} q-8 -10 -12 -2 q4 6 12 2 q8 -10 12 -2 q-4 6 -12 2`} fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" />
            </g>
          ))}
      </svg>

      {wishes.map((wish, index) => {
        const ornamentPosition = getOrnamentSlot({ index, count: wishes.length, treeHeight });
        return (
          <span
            key={wish.id}
            className={`wish-orn sm${wish.is_mine ? " mine" : ""}${isFestive ? " festive" : ""}`}
            data-delay={index % 5}
            title={`${wish.author_nickname}: ${wish.body}`}
            style={{ left: ornamentPosition.x, top: ornamentPosition.y, background: wish.color, zIndex: TREE_Z_INDEX + 1 }}
          />
        );
      })}

      {shownWish && bubblePosition && (
        <div key={shownWish.id + shownWishIndex} className="wish-bubble" style={{ left: bubblePosition.x, top: bubblePosition.y - 14, zIndex: TREE_Z_INDEX + 3 }}>
          <b>{shownWish.author_nickname}</b> {shownWish.body}
        </div>
      )}

      <div className="abs wish-plaque" style={{ left: TREE_CENTER_X, top: TREE_BASE_Y + 24, zIndex: TREE_Z_INDEX + 2 }}>
        {stage.name} · 소원 {total}
      </div>
    </>
  );
}

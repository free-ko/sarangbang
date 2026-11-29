import type { ReactNode } from "react";

const INK = "#2B2A33";
const SKIN = "#FFE3CC";
const CHEEK = "#F4A3B4";
const HEART = "#E8607A";
const GOLD = "#FFD27A";
const SHELL = "#FFF8EE";

const EGG_LEVEL = 1;
const BABY_LEVEL = 2;
const CHILD_LEVEL = 3;
const SWEETHEART_LEVEL = 4;
const MAX_LEVEL = 5;

const VIEWBOX_WIDTH = 64;
const VIEWBOX_HEIGHT = 72;
const FACE_CENTER_X = 22;
const OUTLINE_STROKE = { stroke: INK, strokeWidth: 2.5 };

interface ICharacterSvgProps {
  level: number;
  color: string;
  width: number;
  hasEars?: boolean;
}

interface IHeartPathParams {
  x: number;
  y: number;
  scale: number;
}

const heartPath = ({ x, y, scale }: IHeartPathParams) =>
  `M${x} ${y + 4 * scale} s${-4 * scale} ${-2.5 * scale} ${-5.2 * scale} ${-5 * scale} a${2.9 * scale} ${2.9 * scale} 0 0 1 ${5.2 * scale} ${-2.4 * scale} a${2.9 * scale} ${2.9 * scale} 0 0 1 ${5.2 * scale} ${2.4 * scale} c${-1.2 * scale} ${2.5 * scale} ${-5.2 * scale} ${5 * scale} ${-5.2 * scale} ${5 * scale}z`;

interface IEyesProps {
  y: number;
  gap?: number;
  radius?: number;
  hasShine?: boolean;
}

function Eyes({ y, gap = 5.5, radius = 2, hasShine = false }: IEyesProps) {
  return (
    <>
      <circle cx={FACE_CENTER_X - gap} cy={y} r={radius} fill={INK} />
      <circle cx={FACE_CENTER_X + gap} cy={y} r={radius} fill={INK} />
      {hasShine && (
        <>
          <circle cx={FACE_CENTER_X - gap + radius * 0.4} cy={y - radius * 0.4} r={radius * 0.35} fill="#FFFFFF" />
          <circle cx={FACE_CENTER_X + gap + radius * 0.4} cy={y - radius * 0.4} r={radius * 0.35} fill="#FFFFFF" />
        </>
      )}
    </>
  );
}

interface ICheeksProps {
  y: number;
  gap?: number;
}

function Cheeks({ y, gap = 9 }: ICheeksProps) {
  return (
    <>
      <ellipse cx={FACE_CENTER_X - gap} cy={y} rx="3" ry="1.8" fill={CHEEK} />
      <ellipse cx={FACE_CENTER_X + gap} cy={y} rx="3" ry="1.8" fill={CHEEK} />
    </>
  );
}

interface IFeetProps {
  color: string;
  y?: number;
  gap?: number;
}

function Feet({ color, y = 51, gap = 7 }: IFeetProps) {
  return (
    <>
      <ellipse cx={FACE_CENTER_X - gap} cy={y} rx="5" ry="3" fill={color} stroke={INK} strokeWidth={2} />
      <ellipse cx={FACE_CENTER_X + gap} cy={y} rx="5" ry="3" fill={color} stroke={INK} strokeWidth={2} />
    </>
  );
}

export function CharacterSvg({ level, color, width, hasEars = true }: ICharacterSvgProps) {
  const height = Math.round((width * VIEWBOX_HEIGHT) / VIEWBOX_WIDTH);
  const shadow = <ellipse cx="22" cy="54" rx={10 + Math.min(level, MAX_LEVEL) * 1.6} ry="3" fill={INK} opacity={0.15} />;
  const wrapInSvg = (children: ReactNode) => (
    <svg viewBox="-10 -14 64 72" width={width} height={height} aria-hidden="true">
      {shadow}
      {children}
    </svg>
  );

  if (level <= EGG_LEVEL) {
    return wrapInSvg(
      <>
        <Feet color={color} gap={7} />
        <ellipse cx="22" cy="30" rx="16" ry="20" fill={SHELL} {...OUTLINE_STROKE} />
        <path d="M8 22 l6 -5 l5 5 l6 -5 l5 5 l6 -5" fill="none" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <Eyes y={31} />
        <path d={heartPath({ x: 22, y: 40, scale: 1 })} fill={HEART} />
      </>,
    );
  }

  if (level === BABY_LEVEL) {
    return wrapInSvg(
      <>
        <Feet color={color} gap={6} y={52} />
        <ellipse cx="22" cy="36" rx="16" ry="15" fill={SKIN} {...OUTLINE_STROKE} />
        <path d="M6.6 39 a16 15 0 0 0 30.8 0 q-15.4 5 -30.8 0z" fill={color} stroke={INK} strokeWidth={2} />
        {hasEars && (
          <>
            <path d="M10 26 L10 18 L16 23 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <path d="M34 26 L34 18 L28 23 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          </>
        )}
        <path d="M9 24 q0 -12 13 -13 q13 1 13 13 l-4 -3 l-4 3 l-5 -3 l-5 3 l-4 -3 z" fill={SHELL} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <Eyes y={33} gap={5} radius={2.6} hasShine />
        <Cheeks y={37} gap={9.5} />
        <path d="M20 37.5 q2 1.6 4 0" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      </>,
    );
  }

  if (level === CHILD_LEVEL) {
    return wrapInSvg(
      <>
        <Feet color={color} gap={7} y={52} />
        <path d="M10 36 q-5 4 -4 9" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M10 36 q-5 4 -4 9" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
        <path d="M34 36 q5 4 4 9" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M34 36 q5 4 4 9" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
        <rect x="9" y="29" width="26" height="21" rx="10" fill={color} {...OUTLINE_STROKE} />
        <path d="M10 31 h24 v6 h-24 z" fill={GOLD} stroke={INK} strokeWidth={2} />
        <path d="M28 37 l3 9 l-6 0 z" fill={GOLD} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <circle cx="22" cy="19" r="15" fill={SKIN} {...OUTLINE_STROKE} />
        {hasEars && (
          <>
            <path d="M9 11 L10 -1 L18 7 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <path d="M35 11 L34 -1 L26 7 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          </>
        )}
        <Eyes y={19} hasShine />
        <Cheeks y={24} />
        <path d="M19.5 24.5 q2.5 2.2 5 0" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      </>,
    );
  }

  if (level === SWEETHEART_LEVEL) {
    return wrapInSvg(
      <>
        <path d="M37 38 Q43 24 44 6" fill="none" stroke={INK} strokeWidth={1.5} />
        <path d={heartPath({ x: 44, y: 0, scale: 1.6 })} fill={HEART} stroke={INK} strokeWidth={2} />
        <Feet color={color} gap={8} y={52} />
        <path d="M9 34 q-6 5 -5 11" fill="none" stroke={INK} strokeWidth={5.4} strokeLinecap="round" />
        <path d="M9 34 q-6 5 -5 11" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
        <path d="M35 34 q3 2 3 5" fill="none" stroke={INK} strokeWidth={5.4} strokeLinecap="round" />
        <path d="M35 34 q3 2 3 5" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
        <rect x="8" y="27" width="28" height="23" rx="11" fill={color} {...OUTLINE_STROKE} />
        <path d="M9 29 h26 v5 h-26 z" fill={GOLD} stroke={INK} strokeWidth={2} />
        <path d={heartPath({ x: 22, y: 40, scale: 1 })} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} />
        <circle cx="22" cy="16" r="15.5" fill={SKIN} {...OUTLINE_STROKE} />
        {hasEars && (
          <>
            <path d="M8.5 9 L6 -9 L17 3 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <path d="M9.6 4 L8.4 -4 L13.5 1.5 Z" fill={CHEEK} />
            <path d="M35.5 9 L38 -9 L27 3 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <path d="M34.4 4 L35.6 -4 L30.5 1.5 Z" fill={CHEEK} />
          </>
        )}
        <path d="M22 1 q-1 -5 1 -8" fill="none" stroke="#5E9E4E" strokeWidth={2} strokeLinecap="round" />
        <path d={heartPath({ x: 23, y: -11, scale: 0.75 })} fill={HEART} stroke={INK} strokeWidth={1.2} />
        <Eyes y={16} gap={5.5} radius={2.2} hasShine />
        <Cheeks y={21} gap={9.5} />
        <path d="M19 21 q3 3 6 0" fill="none" stroke={INK} strokeWidth={1.7} strokeLinecap="round" />
      </>,
    );
  }

  return wrapInSvg(
    <>
      <path d="M8 32 q-16 -8 -17 -22 q8 4 10 2 q-2 8 7 12 q-6 2 0 8z" fill="#FFFFFF" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M36 32 q16 -8 17 -22 q-8 4 -10 2 q2 8 -7 12 q6 2 0 8z" fill="#FFFFFF" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M8 29 L2 52 L42 52 L36 29 Z" fill="#C8405E" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <Feet color={color} gap={8} y={52.5} />
      <rect x="8" y="27" width="28" height="24" rx="11" fill={color} {...OUTLINE_STROKE} />
      <circle cx="22" cy="38" r="6" fill={GOLD} stroke={INK} strokeWidth={1.6} />
      <path d={heartPath({ x: 22, y: 36.6, scale: 0.75 })} fill={HEART} />
      <path d="M9 29 h26 v5 h-26 z" fill={GOLD} stroke={INK} strokeWidth={2} />
      <circle cx="22" cy="16" r="16" fill={SKIN} {...OUTLINE_STROKE} />
      {hasEars && (
        <>
          <path d="M8 9 L5 -8 L17 3 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <path d="M9.2 4 L7.8 -3 L13.5 1.5 Z" fill={CHEEK} />
          <path d="M36 9 L39 -8 L27 3 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <path d="M34.8 4 L36.2 -3 L30.5 1.5 Z" fill={CHEEK} />
        </>
      )}
      <path d="M12 3 L13.5 -9 L18 -3 L22 -12 L26 -3 L30.5 -9 L32 3 Z" fill={GOLD} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <circle cx="22" cy="-1.5" r="1.8" fill={HEART} stroke={INK} strokeWidth={1} />
      <Eyes y={16} gap={5.5} radius={2.3} hasShine />
      <Cheeks y={21} gap={10} />
      <path d="M18.5 20.5 q3.5 3.4 7 0" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
      <path d="M-6 -6 l1.2 3 l3 1.2 l-3 1.2 l-1.2 3 l-1.2 -3 l-3 -1.2 l3 -1.2z" fill={GOLD} stroke={INK} strokeWidth={0.8} />
      <path d="M50 22 l1 2.4 l2.4 1 l-2.4 1 l-1 2.4 l-1 -2.4 l-2.4 -1 l2.4 -1z" fill={GOLD} stroke={INK} strokeWidth={0.8} />
    </>,
  );
}

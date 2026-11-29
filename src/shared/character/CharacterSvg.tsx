// 레벨마다 몸 모양이 달라지는 진화형 캐릭터예요 (PRD 8. 사랑 포인트와 레벨).
// Lv.1 알 → Lv.2 알껍데기 모자를 쓴 찹쌀떡 아기 → Lv.3 팔이 생긴 어린이 + 노란 목도리
// → Lv.4 키가 크고 귀가 길어진 사랑둥이 + 하트 새싹 · 하트 풍선 → Lv.5 망토 · 날개 · 왕관을 갖춘 지킴이
// 좌표계는 viewBox(-10 -14 64 72)이고 발끝이 y 52~54예요. 옷 색(color)은 몸에 칠해요.
const INK = "#2B2A33";
const SKIN = "#FFE3CC";
const CHEEK = "#F4A3B4";
const HEART = "#E8607A";
const GOLD = "#FFD27A";
const SHELL = "#FFF8EE";

interface ICharacterSvgProps {
  level: number;
  color: string;
  width: number;
  ears?: boolean;
}

const heartPath = (cx: number, cy: number, s: number) =>
  `M${cx} ${cy + 4 * s} s${-4 * s} ${-2.5 * s} ${-5.2 * s} ${-5 * s} a${2.9 * s} ${2.9 * s} 0 0 1 ${5.2 * s} ${-2.4 * s} a${2.9 * s} ${2.9 * s} 0 0 1 ${5.2 * s} ${2.4 * s} c${-1.2 * s} ${2.5 * s} ${-5.2 * s} ${5 * s} ${-5.2 * s} ${5 * s}z`;

function Eyes({ y, gap = 5.5, r = 2, shine = false }: { y: number; gap?: number; r?: number; shine?: boolean }) {
  return (
    <>
      <circle cx={22 - gap} cy={y} r={r} fill={INK} />
      <circle cx={22 + gap} cy={y} r={r} fill={INK} />
      {shine && (
        <>
          <circle cx={22 - gap + r * 0.4} cy={y - r * 0.4} r={r * 0.35} fill="#FFFFFF" />
          <circle cx={22 + gap + r * 0.4} cy={y - r * 0.4} r={r * 0.35} fill="#FFFFFF" />
        </>
      )}
    </>
  );
}

function Cheeks({ y, gap = 9 }: { y: number; gap?: number }) {
  return (
    <>
      <ellipse cx={22 - gap} cy={y} rx="3" ry="1.8" fill={CHEEK} />
      <ellipse cx={22 + gap} cy={y} rx="3" ry="1.8" fill={CHEEK} />
    </>
  );
}

function Feet({ color, y = 51, gap = 7 }: { color: string; y?: number; gap?: number }) {
  return (
    <>
      <ellipse cx={22 - gap} cy={y} rx="5" ry="3" fill={color} stroke={INK} strokeWidth={2} />
      <ellipse cx={22 + gap} cy={y} rx="5" ry="3" fill={color} stroke={INK} strokeWidth={2} />
    </>
  );
}

export function CharacterSvg({ level, color, width, ears = true }: ICharacterSvgProps) {
  const height = Math.round((width * 72) / 64);
  const stroke = { stroke: INK, strokeWidth: 2.5 };
  const shadow = <ellipse cx="22" cy="54" rx={10 + Math.min(level, 5) * 1.6} ry="3" fill={INK} opacity={0.15} />;
  const svg = (children: React.ReactNode) => (
    <svg viewBox="-10 -14 64 72" width={width} height={height} aria-hidden="true">
      {shadow}
      {children}
    </svg>
  );

  // Lv.1 사랑 알: 발 달린 알, 위쪽에 금이 갔어요
  if (level <= 1) {
    return svg(
      <>
        <Feet color={color} gap={7} />
        <ellipse cx="22" cy="30" rx="16" ry="20" fill={SHELL} {...stroke} />
        <path d="M8 22 l6 -5 l5 5 l6 -5 l5 5 l6 -5" fill="none" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <Eyes y={31} />
        <path d={heartPath(22, 40, 1)} fill={HEART} />
      </>,
    );
  }

  // Lv.2 아기: 머리와 몸이 하나인 찹쌀떡 모양, 깨고 나온 알껍데기를 모자처럼 써요
  if (level === 2) {
    return svg(
      <>
        <Feet color={color} gap={6} y={52} />
        <ellipse cx="22" cy="36" rx="16" ry="15" fill={SKIN} {...stroke} />
        {/* 아기 옷: 몸 아래쪽 반 */}
        <path d="M6.6 39 a16 15 0 0 0 30.8 0 q-15.4 5 -30.8 0z" fill={color} stroke={INK} strokeWidth={2} />
        {ears && (
          <>
            <path d="M10 26 L10 18 L16 23 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <path d="M34 26 L34 18 L28 23 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          </>
        )}
        {/* 알껍데기 모자 */}
        <path d="M9 24 q0 -12 13 -13 q13 1 13 13 l-4 -3 l-4 3 l-5 -3 l-5 3 l-4 -3 z" fill={SHELL} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <Eyes y={33} gap={5} r={2.6} shine />
        <Cheeks y={37} gap={9.5} />
        <path d="M20 37.5 q2 1.6 4 0" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      </>,
    );
  }

  // Lv.3 어린이: 머리와 몸이 나뉘고 팔이 생겨요. 노란 목도리
  if (level === 3) {
    return svg(
      <>
        <Feet color={color} gap={7} y={52} />
        <path d="M10 36 q-5 4 -4 9" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M10 36 q-5 4 -4 9" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
        <path d="M34 36 q5 4 4 9" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M34 36 q5 4 4 9" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
        <rect x="9" y="29" width="26" height="21" rx="10" fill={color} {...stroke} />
        <path d="M10 31 h24 v6 h-24 z" fill={GOLD} stroke={INK} strokeWidth={2} />
        <path d="M28 37 l3 9 l-6 0 z" fill={GOLD} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <circle cx="22" cy="19" r="15" fill={SKIN} {...stroke} />
        {ears && (
          <>
            <path d="M9 11 L10 -1 L18 7 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <path d="M35 11 L34 -1 L26 7 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          </>
        )}
        <Eyes y={19} shine />
        <Cheeks y={24} />
        <path d="M19.5 24.5 q2.5 2.2 5 0" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      </>,
    );
  }

  // Lv.4 사랑둥이: 키가 크고 귀가 길어져요. 머리에 하트 새싹, 손에 하트 풍선
  if (level === 4) {
    return svg(
      <>
        {/* 하트 풍선 */}
        <path d="M37 38 Q43 24 44 6" fill="none" stroke={INK} strokeWidth={1.5} />
        <path d={heartPath(44, 0, 1.6)} fill={HEART} stroke={INK} strokeWidth={2} />
        <Feet color={color} gap={8} y={52} />
        <path d="M9 34 q-6 5 -5 11" fill="none" stroke={INK} strokeWidth={5.4} strokeLinecap="round" />
        <path d="M9 34 q-6 5 -5 11" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
        <path d="M35 34 q3 2 3 5" fill="none" stroke={INK} strokeWidth={5.4} strokeLinecap="round" />
        <path d="M35 34 q3 2 3 5" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
        <rect x="8" y="27" width="28" height="23" rx="11" fill={color} {...stroke} />
        <path d="M9 29 h26 v5 h-26 z" fill={GOLD} stroke={INK} strokeWidth={2} />
        <path d={heartPath(22, 40, 1)} fill="#FFFFFF" stroke={INK} strokeWidth={1.2} />
        <circle cx="22" cy="16" r="15.5" fill={SKIN} {...stroke} />
        {ears && (
          <>
            <path d="M8.5 9 L6 -9 L17 3 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <path d="M9.6 4 L8.4 -4 L13.5 1.5 Z" fill={CHEEK} />
            <path d="M35.5 9 L38 -9 L27 3 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <path d="M34.4 4 L35.6 -4 L30.5 1.5 Z" fill={CHEEK} />
          </>
        )}
        {/* 하트 새싹 */}
        <path d="M22 1 q-1 -5 1 -8" fill="none" stroke="#5E9E4E" strokeWidth={2} strokeLinecap="round" />
        <path d={heartPath(23, -11, 0.75)} fill={HEART} stroke={INK} strokeWidth={1.2} />
        <Eyes y={16} gap={5.5} r={2.2} shine />
        <Cheeks y={21} gap={9.5} />
        <path d="M19 21 q3 3 6 0" fill="none" stroke={INK} strokeWidth={1.7} strokeLinecap="round" />
      </>,
    );
  }

  // Lv.5 사랑방 지킴이: 가장 커요. 날개 · 망토 · 왕관 · 가슴의 금빛 하트 · 반짝이
  return svg(
    <>
      {/* 날개 */}
      <path d="M8 32 q-16 -8 -17 -22 q8 4 10 2 q-2 8 7 12 q-6 2 0 8z" fill="#FFFFFF" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M36 32 q16 -8 17 -22 q-8 4 -10 2 q2 8 -7 12 q6 2 0 8z" fill="#FFFFFF" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      {/* 망토 */}
      <path d="M8 29 L2 52 L42 52 L36 29 Z" fill="#C8405E" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <Feet color={color} gap={8} y={52.5} />
      <rect x="8" y="27" width="28" height="24" rx="11" fill={color} {...stroke} />
      <circle cx="22" cy="38" r="6" fill={GOLD} stroke={INK} strokeWidth={1.6} />
      <path d={heartPath(22, 36.6, 0.75)} fill={HEART} />
      <path d="M9 29 h26 v5 h-26 z" fill={GOLD} stroke={INK} strokeWidth={2} />
      <circle cx="22" cy="16" r="16" fill={SKIN} {...stroke} />
      {ears && (
        <>
          <path d="M8 9 L5 -8 L17 3 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <path d="M9.2 4 L7.8 -3 L13.5 1.5 Z" fill={CHEEK} />
          <path d="M36 9 L39 -8 L27 3 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <path d="M34.8 4 L36.2 -3 L30.5 1.5 Z" fill={CHEEK} />
        </>
      )}
      {/* 왕관 */}
      <path d="M12 3 L13.5 -9 L18 -3 L22 -12 L26 -3 L30.5 -9 L32 3 Z" fill={GOLD} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <circle cx="22" cy="-1.5" r="1.8" fill={HEART} stroke={INK} strokeWidth={1} />
      <Eyes y={16} gap={5.5} r={2.3} shine />
      <Cheeks y={21} gap={10} />
      <path d="M18.5 20.5 q3.5 3.4 7 0" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
      {/* 반짝이 */}
      <path d="M-6 -6 l1.2 3 l3 1.2 l-3 1.2 l-1.2 3 l-1.2 -3 l-3 -1.2 l3 -1.2z" fill={GOLD} stroke={INK} strokeWidth={0.8} />
      <path d="M50 22 l1 2.4 l2.4 1 l-2.4 1 l-1 2.4 l-1 -2.4 l-2.4 -1 l2.4 -1z" fill={GOLD} stroke={INK} strokeWidth={0.8} />
    </>,
  );
}

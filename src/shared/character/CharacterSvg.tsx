// 연습 버전 charSVG()를 그대로 옮겼어요. 레벨별 모습은 PRD 8. 사랑 포인트와 레벨 표를 따라요.
const INK = "#2B2A33";
const SKIN = "#FFE3CC";

type Props = {
  level: number;
  color: string;
  width: number;
  ears?: boolean;
};

export function CharacterSvg({ level, color, width, ears = true }: Props) {
  const height = Math.round((width * 72) / 64);
  const stroke = { stroke: INK, strokeWidth: 2.5 };

  const shadow = <ellipse cx="22" cy="54" rx="14" ry="3" fill={INK} opacity={0.15} />;

  if (level <= 1) {
    return (
      <svg viewBox="-10 -14 64 72" width={width} height={height} aria-hidden="true">
        {shadow}
        <ellipse cx="15" cy="51" rx="5" ry="3" fill={color} stroke={INK} strokeWidth={2} />
        <ellipse cx="29" cy="51" rx="5" ry="3" fill={color} stroke={INK} strokeWidth={2} />
        <ellipse cx="22" cy="30" rx="16" ry="20" fill="#FFF8EE" {...stroke} />
        <path d="M8 22 l6 -5 l5 5 l6 -5 l5 5 l6 -5" fill="none" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <circle cx="17" cy="31" r="2" fill={INK} />
        <circle cx="27" cy="31" r="2" fill={INK} />
        <path d="M22 45 s-4-2.5-5.2-5 a2.9 2.9 0 0 1 5.2-2.4 a2.9 2.9 0 0 1 5.2 2.4 c-1.2 2.5-5.2 5-5.2 5z" fill="#E8607A" />
      </svg>
    );
  }

  return (
    <svg viewBox="-10 -14 64 72" width={width} height={height} aria-hidden="true">
      {shadow}
      {level >= 5 && (
        <>
          <ellipse cx="3" cy="36" rx="9" ry="12" fill="#FFFFFF" stroke={INK} strokeWidth={2.2} />
          <ellipse cx="41" cy="36" rx="9" ry="12" fill="#FFFFFF" stroke={INK} strokeWidth={2.2} />
        </>
      )}
      {level >= 4 && (
        <>
          <path d="M35 38 L46 2" stroke={INK} strokeWidth={1.5} />
          <path d="M46 4 s-7-4-8.5-8 a4.5 4.5 0 0 1 8.5-3.5 a4.5 4.5 0 0 1 8.5 3.5 c-1.5 4-8.5 8-8.5 8z" fill="#E8607A" stroke={INK} strokeWidth={2} />
        </>
      )}
      <rect x="9" y="28" width="26" height="22" rx="10" fill={color} {...stroke} />
      {level >= 3 && (
        <>
          <path d="M10 31 h24 v6 h-24 z" fill="#FFD27A" stroke={INK} strokeWidth={2} />
          <path d="M28 37 l3 9 l-6 0 z" fill="#FFD27A" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        </>
      )}
      <circle cx="22" cy="20" r="15" fill={SKIN} {...stroke} />
      <circle cx="16.5" cy="20" r="2" fill={INK} />
      <circle cx="27.5" cy="20" r="2" fill={INK} />
      <ellipse cx="13" cy="25" rx="3" ry="1.8" fill="#F4A3B4" />
      <ellipse cx="31" cy="25" rx="3" ry="1.8" fill="#F4A3B4" />
      {ears && (
        <>
          <path d="M9 12 L11 1 L18 8 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <path d="M35 12 L33 1 L26 8 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        </>
      )}
      {level >= 5 && (
        <path d="M13 4 L15 -8 L22 -1 L29 -8 L31 4 Z" fill="#FFD27A" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      )}
    </svg>
  );
}

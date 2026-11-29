import type { CSSProperties, ReactNode } from "react";

const DJ_SCREEN_BOUNDS = { left: 44, top: 104, width: 256, height: 144 };

interface IDjScreenSlotProps {
  className: string;
  style: CSSProperties;
  empty: ReactNode;
}

interface ICafeMusicArtProps {
  isPlaying: boolean;
  screen: (props: IDjScreenSlotProps) => ReactNode;
}

interface IDjPartProps {
  isPlaying: boolean;
}

function EmptyScreen() {
  return (
    <div className="dj-empty">
      <svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#2B2A33" stroke="#55535E" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="14" fill="none" stroke="#55535E" strokeWidth="1" />
        <circle cx="24" cy="24" r="7" fill="#E8607A" />
        <circle cx="24" cy="24" r="2" fill="#FFF8EE" />
      </svg>
      <b>사랑방 LP 바</b>
      <span>DJ 부스 앞에서 Space를 눌러 신청곡을 틀어요</span>
    </div>
  );
}

function DjCharacter({ isPlaying }: IDjPartProps) {
  return (
    <svg className={`abs${isPlaying ? " dj-bob" : ""}`} style={{ left: 138, top: 290, zIndex: 338 }} width="52" height="60" viewBox="0 0 52 60" aria-hidden="true">
      <rect x="12" y="34" width="28" height="26" rx="10" fill="#2B2A33" stroke="#2B2A33" strokeWidth="2.5" />
      <circle cx="26" cy="22" r="14" fill="#FFE3CC" stroke="#2B2A33" strokeWidth="2.5" />
      <path d="M14 18 q12 -14 24 0" fill="#6B4A2F" stroke="#2B2A33" strokeWidth="2" />
      <path d="M10 24 q0 -18 16 -18 q16 0 16 18" fill="none" stroke="#2B2A33" strokeWidth="3" />
      <rect x="6" y="20" width="8" height="11" rx="3" fill="#E8607A" stroke="#2B2A33" strokeWidth="2" />
      <rect x="38" y="20" width="8" height="11" rx="3" fill="#E8607A" stroke="#2B2A33" strokeWidth="2" />
      <circle cx="21" cy="23" r="1.8" fill="#2B2A33" />
      <circle cx="31" cy="23" r="1.8" fill="#2B2A33" />
      <path d="M23 28 q3 2.4 6 0" fill="none" stroke="#2B2A33" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function DjBooth({ isPlaying }: IDjPartProps) {
  return (
    <svg className="abs" style={{ left: 70, top: 326, zIndex: 380 }} width="188" height="56" viewBox="0 0 188 56" aria-hidden="true">
      <rect x="2" y="16" width="184" height="38" rx="6" fill="#4A3B5C" stroke="#2B2A33" strokeWidth="3" />
      <rect x="2" y="6" width="184" height="16" rx="5" fill="#C8405E" stroke="#2B2A33" strokeWidth="3" />
      <text x="94" y="44" textAnchor="middle" fontFamily="var(--display)" fontSize="13" fill="#FFD27A">
        사랑방 DJ
      </text>
      <g className={isPlaying ? "a-spin" : undefined} style={{ transformOrigin: "40px 13px" }}>
        <ellipse cx="40" cy="13" rx="26" ry="6" fill="#2B2A33" />
        <ellipse cx="40" cy="13" rx="7" ry="2" fill="#FFD27A" />
      </g>
      <g className={isPlaying ? "a-spin" : undefined} style={{ transformOrigin: "148px 13px", animationDuration: "2.6s" }}>
        <ellipse cx="148" cy="13" rx="26" ry="6" fill="#2B2A33" />
        <ellipse cx="148" cy="13" rx="7" ry="2" fill="#6C8FD9" />
      </g>
      <rect x="80" y="8" width="28" height="10" rx="2" fill="#2B2A33" />
      <circle cx="88" cy="13" r="2" fill={isPlaying ? "#7DBB6A" : "#55535E"} />
      <circle cx="100" cy="13" r="2" fill={isPlaying ? "#E8607A" : "#55535E"} />
    </svg>
  );
}

export function CafeMusicArt({ isPlaying, screen }: ICafeMusicArtProps) {
  return (
    <>
      <div
        className="abs dj-frame"
        style={{ left: DJ_SCREEN_BOUNDS.left - 10, top: DJ_SCREEN_BOUNDS.top - 10, width: DJ_SCREEN_BOUNDS.width + 20, height: DJ_SCREEN_BOUNDS.height + 20, zIndex: 300 }}
      />
      {screen({ className: "dj-screen", style: { ...DJ_SCREEN_BOUNDS, zIndex: 301 }, empty: <EmptyScreen /> })}
      <div className={`abs dj-sign${isPlaying ? " on" : ""}`} style={{ left: DJ_SCREEN_BOUNDS.left + DJ_SCREEN_BOUNDS.width / 2, top: DJ_SCREEN_BOUNDS.top + DJ_SCREEN_BOUNDS.height + 4, zIndex: 302 }}>
        ♪ ON AIR
      </div>
      <DjCharacter isPlaying={isPlaying} />
      <DjBooth isPlaying={isPlaying} />
      {isPlaying && (
        <>
          <span className="abs a-note" style={{ left: 74, top: 300, zIndex: 390, fontSize: 22 }}>
            ♪
          </span>
          <span className="abs a-note" style={{ left: 242, top: 292, zIndex: 390, fontSize: 18, animationDelay: "1.1s" }}>
            ♫
          </span>
        </>
      )}
    </>
  );
}

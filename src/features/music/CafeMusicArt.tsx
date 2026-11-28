/** 카페 왼쪽 음악 코너의 전축. 음악이 나오면 레코드가 돌고 음표가 떠올라요 */
export function CafeMusicArt({ playing }: { playing: boolean }) {
  return (
    <>
      <svg className="abs" style={{ left: 302, top: 300, zIndex: 392 }} width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
        <rect x="8" y="44" width="80" height="46" rx="6" fill="#9A6B45" stroke="#2B2A33" strokeWidth="3" />
        <rect x="16" y="54" width="28" height="28" rx="4" fill="#7A5236" stroke="#2B2A33" strokeWidth="2" />
        <circle cx="30" cy="68" r="8" fill="#2B2A33" />
        <circle cx="30" cy="68" r="3" fill="#E8607A" />
        <rect x="52" y="54" width="28" height="28" rx="4" fill="#7A5236" stroke="#2B2A33" strokeWidth="2" />
        <circle cx="66" cy="68" r="8" fill="#2B2A33" />
        <circle cx="66" cy="68" r="3" fill="#E8607A" />
        <rect x="10" y="30" width="76" height="16" rx="4" fill="#C8405E" stroke="#2B2A33" strokeWidth="3" />
        <g className={playing ? "a-spin" : undefined} style={{ transformOrigin: "40px 30px" }}>
          <ellipse cx="40" cy="30" rx="20" ry="7" fill="#2B2A33" />
          <ellipse cx="40" cy="30" rx="6" ry="2.4" fill="#FFD27A" />
        </g>
        <path d="M70 18 L70 30 L58 33" fill="none" stroke="#2B2A33" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      {playing && (
        <>
          <span className="abs a-note" style={{ left: 310, top: 280, zIndex: 393, fontSize: 22 }}>
            ♪
          </span>
          <span className="abs a-note" style={{ left: 368, top: 270, zIndex: 393, fontSize: 18, animationDelay: "1s" }}>
            ♫
          </span>
        </>
      )}
      <div className="label" style={{ left: 306, top: 402, zIndex: 393, fontSize: 13 }}>
        음악 코너
      </div>
    </>
  );
}

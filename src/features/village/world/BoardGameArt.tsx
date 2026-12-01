const GAME_BOXES = [
  { x: 6, width: 30, height: 70, color: "#E8607A" },
  { x: 40, width: 24, height: 58, color: "#6C8FD9" },
  { x: 68, width: 34, height: 66, color: "#F2B640" },
  { x: 106, width: 26, height: 52, color: "#7DBB6A" },
  { x: 136, width: 32, height: 70, color: "#A77BD9" },
  { x: 172, width: 22, height: 60, color: "#F7CDD7" },
] as const;
const BOTTOM_SHELF_BOXES = [
  { x: 10, width: 60, height: 22, color: "#CFE3FA" },
  { x: 10, width: 54, height: 20, color: "#FFD27A" },
  { x: 90, width: 70, height: 24, color: "#D6F0E4" },
  { x: 96, width: 62, height: 20, color: "#F7CDD7" },
] as const;
const MINI_BINGO_CELLS = Array.from({ length: 25 }, (_, index) => index);
const MINI_BINGO_DONE = new Set([0, 6, 12, 18, 24, 2, 9]);

export function BoardGameArt() {
  return (
    <div className="scene">
      <div className="abs" style={{ left: 0, top: 0, width: "1280px", height: "800px", background: "#E7F4F8" }} />
      <div
        className="abs"
        style={{
          left: 0,
          top: "340px",
          width: "1280px",
          height: "460px",
          background: "repeating-conic-gradient(#FFF3E2 0 25%, #F4E2C8 0 50%) 0 0 / 80px 80px",
        }}
      />
      <div className="abs" style={{ left: 0, top: "330px", width: "1280px", height: "18px", boxSizing: "border-box", background: "#9A6B45", borderTop: "3px solid #2B2A33", borderBottom: "3px solid #2B2A33" }} />

      <svg className="abs" style={{ left: "430px", top: "40px", zIndex: 300 }} width="260" height="70" viewBox="0 0 260 70" aria-hidden="true">
        <rect x="3" y="10" width="254" height="50" rx="12" fill="#2B2A33" />
        <rect x="14" y="20" width="30" height="30" rx="6" fill="#FFFFFF" stroke="#E8607A" strokeWidth="2" />
        <circle cx="22" cy="28" r="2.6" fill="#E8607A" />
        <circle cx="29" cy="35" r="2.6" fill="#E8607A" />
        <circle cx="36" cy="42" r="2.6" fill="#E8607A" />
        <text x="146" y="44" textAnchor="middle" fontFamily="Jua, sans-serif" fontSize="22" fill="#FFD27A">
          사랑방 보드게임방
        </text>
      </svg>

      <svg className="abs" style={{ left: "120px", top: "150px", zIndex: 300 }} width="280" height="170" viewBox="0 0 280 170" aria-hidden="true">
        <rect x="4" y="4" width="272" height="150" rx="8" fill="#3E5A4C" stroke="#9A6B45" strokeWidth="8" />
        <text x="140" y="44" textAnchor="middle" fontFamily="Jua, sans-serif" fontSize="20" fill="#FFFFFF">
          오늘의 게임
        </text>
        <text x="140" y="82" textAnchor="middle" fontFamily="Jua, sans-serif" fontSize="26" fill="#FFD27A">
          데이트 빙고 ♡
        </text>
        <text x="140" y="118" textAnchor="middle" fontFamily="Jua, sans-serif" fontSize="15" fill="#F7CDD7">
          3빙고 먼저 하면 소원 하나!
        </text>
        <rect x="120" y="150" width="40" height="18" rx="3" fill="#9A6B45" />
      </svg>

      <svg className="abs" style={{ left: "760px", top: "130px", zIndex: 300 }} width="200" height="210" viewBox="0 0 200 210" aria-hidden="true">
        <rect x="2" y="2" width="196" height="206" rx="6" fill="#B98556" stroke="#2B2A33" strokeWidth="3" />
        <rect x="2" y="96" width="196" height="10" fill="#8A5E3A" />
        <rect x="2" y="196" width="196" height="12" fill="#8A5E3A" />
        {GAME_BOXES.map((box) => (
          <rect key={box.x} x={box.x} y={96 - box.height} width={box.width} height={box.height} rx="3" fill={box.color} stroke="#2B2A33" strokeWidth="2" />
        ))}
        {BOTTOM_SHELF_BOXES.map((box, index) => (
          <rect key={index} x={box.x + (index % 2) * 6} y={index % 2 === 0 ? 174 : 152} width={box.width} height={box.height} rx="3" fill={box.color} stroke="#2B2A33" strokeWidth="2" />
        ))}
        <circle cx="178" cy="160" r="12" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="2" />
        <circle cx="178" cy="160" r="3" fill="#E8607A" />
      </svg>

      <svg className="abs" style={{ left: "420px", top: "372px", zIndex: 470 }} width="280" height="130" viewBox="0 0 280 130" aria-hidden="true">
        <ellipse cx="140" cy="118" rx="120" ry="10" fill="#000000" opacity=".12" />
        <rect x="24" y="60" width="16" height="60" rx="3" fill="#8A5E3A" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="240" y="60" width="16" height="60" rx="3" fill="#8A5E3A" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="8" y="44" width="264" height="24" rx="8" fill="#B98556" stroke="#2B2A33" strokeWidth="3" />
        <rect x="100" y="4" width="80" height="50" rx="4" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="2.5" transform="skewX(-12)" />
        {MINI_BINGO_CELLS.map((cell) => (
          <rect
            key={cell}
            x={112 + (cell % 5) * 14}
            y={9 + Math.floor(cell / 5) * 8.6}
            width="11"
            height="6.6"
            rx="1.4"
            fill={MINI_BINGO_DONE.has(cell) ? "#E8607A" : "#F7CDD7"}
            transform="skewX(-12)"
          />
        ))}
        <rect x="40" y="30" width="18" height="18" rx="4" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="2" />
        <circle cx="49" cy="39" r="2.5" fill="#E8607A" />
        <rect x="214" y="28" width="22" height="16" rx="2" fill="#CFE3FA" stroke="#2B2A33" strokeWidth="2" />
        <path d="M225 31 s-3-2-3.6-3.6 a1.8 1.8 0 0 1 3.6-1.4 a1.8 1.8 0 0 1 3.6 1.4 c-.6 1.6-3.6 3.6-3.6 3.6z" fill="#E8607A" transform="translate(0 9)" />
      </svg>

      <svg className="abs" style={{ left: "140px", top: "460px", zIndex: 530 }} width="160" height="90" viewBox="0 0 160 90" aria-hidden="true">
        <rect x="22" y="40" width="12" height="46" rx="3" fill="#8A5E3A" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="126" y="40" width="12" height="46" rx="3" fill="#8A5E3A" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="8" y="28" width="144" height="18" rx="6" fill="#B98556" stroke="#2B2A33" strokeWidth="3" />
        <rect x="30" y="8" width="20" height="20" rx="4" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="2" transform="rotate(-10 40 18)" />
        <circle cx="36" cy="14" r="2.2" fill="#2B2A33" />
        <circle cx="44" cy="22" r="2.2" fill="#2B2A33" />
        <rect x="80" y="12" width="40" height="16" rx="2" fill="#F2B640" stroke="#2B2A33" strokeWidth="2" />
        <rect x="88" y="6" width="40" height="16" rx="2" fill="#A77BD9" stroke="#2B2A33" strokeWidth="2" />
      </svg>

      <div
        className="abs"
        style={{ left: "516px", top: "604px", width: "88px", height: "24px", boxSizing: "border-box", background: "#6C8FD9", border: "2.5px solid #2B2A33", borderRadius: "6px" }}
      />
      <div className="abs" style={{ left: "520px", top: "638px", padding: "2px 8px", background: "var(--leaf)", color: "#FFFFFF", borderRadius: "6px", fontSize: "12px", fontWeight: 700 }}>
        나가는 문
      </div>
    </div>
  );
}

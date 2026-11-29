type TCupPosition = [x: number, y: number, zIndex: number];

const CUPS: TCupPosition[] = [
  [497, 402, 431],
  [523, 402, 431],
  [237, 492, 521],
  [263, 492, 521],
  [807, 492, 521],
  [833, 492, 521],
];
const STEAM_DELAY_STEP_SECONDS = 0.35;

interface ICupSteamProps {
  x: number;
  y: number;
  zIndex: number;
  delaySeconds: number;
}

function CupSteam({ x, y, zIndex, delaySeconds }: ICupSteamProps) {
  return (
    <svg className="abs cup-steam" style={{ left: x - 12, top: y - 40, zIndex }} width="24" height="40" viewBox="0 0 24 40" aria-hidden="true">
      <path className="wisp" style={{ animationDelay: `${delaySeconds}s` }} d="M9 38 C3 30 15 24 9 16 C5 10 11 6 9 2" />
      <path className="wisp" style={{ animationDelay: `${delaySeconds + 1.1}s` }} d="M15 38 C21 30 9 24 15 16 C19 10 13 6 15 2" />
    </svg>
  );
}

export function CafeArt() {
  return (
    <div className="scene">
      <div
        className="abs"
        style={{
          left: "0",
          top: "0",
          width: "1280px",
          height: "320px",
          background: "#F7E6D2",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "0",
          top: "300px",
          width: "1280px",
          height: "22px",
          boxSizing: "border-box",
          background: "#C98E5A",
          borderTop: "3px solid #2B2A33",
          borderBottom: "3px solid #2B2A33",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "0",
          top: "322px",
          width: "1280px",
          height: "308px",
          background: "repeating-linear-gradient(0deg,#D9A066 0 38px,#CB915A 38px 40px)",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "0",
          top: "630px",
          width: "1280px",
          height: "170px",
          boxSizing: "border-box",
          background: "#F7E6D2",
          borderTop: "3px solid #2B2A33",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "330px",
          top: "140px",
          width: "360px",
          height: "152px",
          boxSizing: "border-box",
          overflow: "hidden",
          background: "linear-gradient(#A9D8F0,#E3F3FB)",
          border: "4px solid #2B2A33",
          borderRadius: "12px",
        }}
      >
        <svg
          className="a-cloud"
          style={{
            position: "absolute",
            left: "0",
            top: "18px",
            animationDuration: "38s",
          }}
          width="90"
          height="38"
          viewBox="0 0 120 50"
          aria-hidden="true"
        >
          <path d="M20 44 a16 16 0 0 1 4 -31 a22 22 0 0 1 40 -4 a18 18 0 0 1 32 12 a12 12 0 0 1 4 23 z" fill="#FFFFFF" />
        </svg>
        <div
          style={{
            position: "absolute",
            left: "116px",
            top: "0",
            bottom: "0",
            width: "4px",
            background: "#2B2A33",
          }}
        ></div>
        <div
          style={{
            position: "absolute",
            left: "236px",
            top: "0",
            bottom: "0",
            width: "4px",
            background: "#2B2A33",
          }}
        ></div>
      </div>
      <div className="label" style={{ left: "466px", top: "100px", fontSize: "14px" }}>
        1층 창가
      </div>
      <div
        className="abs"
        style={{
          left: "740px",
          top: "100px",
          width: "250px",
          height: "76px",
          boxSizing: "border-box",
          padding: "8px 12px",
          background: "#2B2A33",
          color: "#FFF8EE",
          borderRadius: "10px",
          fontFamily: "var(--display)",
          fontSize: "14px",
          lineHeight: 1.45,
        }}
      >
        오늘의 메뉴
        <br />
        <span style={{ color: "#FFD27A" }}>설렘 라떼 · 두근 에이드 · 고백 쿠키</span>
      </div>
      <svg className="abs" style={{ left: "846px", top: "196px" }} width="44" height="56" viewBox="0 0 44 56" aria-hidden="true">
        <rect x="9" y="28" width="26" height="22" rx="10" fill="#7DBB6A" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="22" cy="20" r="15" fill="#FFE3CC" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="16.5" cy="20" r="2" fill="#2B2A33" />
        <circle cx="27.5" cy="20" r="2" fill="#2B2A33" />
        <ellipse cx="13" cy="25" rx="3" ry="1.8" fill="#F4A3B4" />
        <ellipse cx="31" cy="25" rx="3" ry="1.8" fill="#F4A3B4" />
        <path d="M8 10 h28 v-4 h-28 z" fill="#2B2A33" />
      </svg>
      <div
        className="abs"
        style={{
          left: "740px",
          top: "236px",
          width: "250px",
          height: "64px",
          boxSizing: "border-box",
          background: "#9A6B45",
          border: "3px solid #2B2A33",
          borderRadius: "8px",
        }}
      ></div>
      <svg className="abs" style={{ left: "760px", top: "206px" }} width="44" height="36" viewBox="0 0 44 36" aria-hidden="true">
        <rect x="4" y="4" width="36" height="30" rx="4" fill="#C9D3DD" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="12" y="20" width="10" height="10" rx="2" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="1.5" />
      </svg>
      <div
        className="abs"
        style={{
          left: "868px",
          top: "178px",
          padding: "2px 8px",
          background: "#FFFFFF",
          border: "2px solid #2B2A33",
          borderRadius: "10px",
          fontSize: "12px",
        }}
      >
        카페 주인
      </div>
      <svg className="abs" style={{ left: "980px", top: "300px", zIndex: 360 }} width="50" height="64" viewBox="0 0 50 64" aria-hidden="true">
        <path d="M12 40 h26 l-4 22 h-18 z" fill="#C98E5A" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="25" cy="26" r="16" fill="#7DBB6A" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="18" cy="20" r="4" fill="#95CC82" />
      </svg>
      <div
        className="abs"
        style={{
          left: "430px",
          top: "416px",
          width: "160px",
          height: "56px",
          borderRadius: "50%",
          background: "rgba(255,241,220,.55)",
          border: "2px dashed #9A6B45",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "428px",
          top: "418px",
          width: "28px",
          height: "30px",
          background: "#E8607A",
          border: "2.5px solid #2B2A33",
          borderRadius: "8px",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "564px",
          top: "418px",
          width: "28px",
          height: "30px",
          background: "#E8607A",
          border: "2.5px solid #2B2A33",
          borderRadius: "8px",
        }}
      ></div>
      <svg className="abs" style={{ left: "478px", top: "396px", zIndex: 430 }} width="64" height="48" viewBox="0 0 64 48" aria-hidden="true">
        <rect x="29" y="18" width="6" height="28" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2" />
        <ellipse cx="32" cy="16" rx="30" ry="12" fill="#FFF1DC" stroke="#2B2A33" strokeWidth="3" />
        <rect x="14" y="6" width="10" height="9" rx="2" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="1.8" />
        <rect x="40" y="6" width="10" height="9" rx="2" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="1.8" />
      </svg>
      <div
        className="abs"
        style={{
          left: "510px",
          top: "460px",
          transform: "translateX(-50%)",
          zIndex: 432,
          padding: "1px 8px",
          background: "var(--paper)",
          border: "2px solid var(--ink)",
          borderRadius: "999px",
          fontSize: "12px",
          whiteSpace: "nowrap",
        }}
      >
        1층 창가 자리
      </div>
      <div
        className="abs"
        style={{
          left: "170px",
          top: "506px",
          width: "160px",
          height: "56px",
          borderRadius: "50%",
          background: "rgba(255,241,220,.55)",
          border: "2px dashed #9A6B45",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "168px",
          top: "508px",
          width: "28px",
          height: "30px",
          background: "#E8607A",
          border: "2.5px solid #2B2A33",
          borderRadius: "8px",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "304px",
          top: "508px",
          width: "28px",
          height: "30px",
          background: "#E8607A",
          border: "2.5px solid #2B2A33",
          borderRadius: "8px",
        }}
      ></div>
      <svg className="abs" style={{ left: "218px", top: "486px", zIndex: 520 }} width="64" height="48" viewBox="0 0 64 48" aria-hidden="true">
        <rect x="29" y="18" width="6" height="28" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2" />
        <ellipse cx="32" cy="16" rx="30" ry="12" fill="#FFF1DC" stroke="#2B2A33" strokeWidth="3" />
        <rect x="14" y="6" width="10" height="9" rx="2" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="1.8" />
        <rect x="40" y="6" width="10" height="9" rx="2" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="1.8" />
      </svg>
      <div
        className="abs"
        style={{
          left: "250px",
          top: "550px",
          transform: "translateX(-50%)",
          zIndex: 522,
          padding: "1px 8px",
          background: "var(--paper)",
          border: "2px solid var(--ink)",
          borderRadius: "999px",
          fontSize: "12px",
          whiteSpace: "nowrap",
        }}
      >
        푹신한 소파 자리
      </div>
      <div
        className="abs"
        style={{
          left: "740px",
          top: "506px",
          width: "160px",
          height: "56px",
          borderRadius: "50%",
          background: "rgba(255,241,220,.55)",
          border: "2px dashed #9A6B45",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "738px",
          top: "508px",
          width: "28px",
          height: "30px",
          background: "#E8607A",
          border: "2.5px solid #2B2A33",
          borderRadius: "8px",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "874px",
          top: "508px",
          width: "28px",
          height: "30px",
          background: "#E8607A",
          border: "2.5px solid #2B2A33",
          borderRadius: "8px",
        }}
      ></div>
      <svg className="abs" style={{ left: "788px", top: "486px", zIndex: 520 }} width="64" height="48" viewBox="0 0 64 48" aria-hidden="true">
        <rect x="29" y="18" width="6" height="28" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2" />
        <ellipse cx="32" cy="16" rx="30" ry="12" fill="#FFF1DC" stroke="#2B2A33" strokeWidth="3" />
        <rect x="14" y="6" width="10" height="9" rx="2" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="1.8" />
        <rect x="40" y="6" width="10" height="9" rx="2" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="1.8" />
      </svg>
      <div
        className="abs"
        style={{
          left: "820px",
          top: "550px",
          transform: "translateX(-50%)",
          zIndex: 522,
          padding: "1px 8px",
          background: "var(--paper)",
          border: "2px solid var(--ink)",
          borderRadius: "999px",
          fontSize: "12px",
          whiteSpace: "nowrap",
        }}
      >
        구석 2인석
      </div>
      <div
        className="abs"
        style={{
          left: "516px",
          top: "604px",
          width: "88px",
          height: "24px",
          boxSizing: "border-box",
          background: "#E8607A",
          border: "2.5px solid #2B2A33",
          borderRadius: "6px",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "520px",
          top: "638px",
          padding: "2px 8px",
          background: "var(--leaf)",
          color: "#FFFFFF",
          borderRadius: "6px",
          fontSize: "12px",
          fontWeight: 700,
        }}
      >
        나가는 문
      </div>
      {CUPS.map(([x, y, zIndex], index) => (
        <CupSteam key={index} x={x} y={y} zIndex={zIndex} delaySeconds={index * STEAM_DELAY_STEP_SECONDS} />
      ))}
    </div>
  );
}

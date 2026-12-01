export function StreetArt() {
  return (
    <div className="scene">
      <div className="abs street-sky" style={{ left: "0", top: "0", width: "1280px", height: "340px" }}></div>
      <svg className="abs a-twinkle street-star" style={{ left: "470px", top: "110px" }} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" />
      </svg>
      <svg className="abs a-twinkle street-star" style={{ left: "690px", top: "84px", animationDelay: ".7s" }} width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" />
      </svg>
      <svg className="abs a-twinkle street-star" style={{ left: "930px", top: "130px", animationDelay: "1.3s" }} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" />
      </svg>
      <div
        className="abs"
        style={{
          left: "0",
          top: "330px",
          width: "1280px",
          height: "340px",
          background: "repeating-linear-gradient(90deg,transparent 0 78px,rgba(43,42,51,.06) 78px 80px),repeating-linear-gradient(0deg,#EADFCF 0 38px,#DCCDB8 38px 40px)",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "0",
          top: "326px",
          width: "1280px",
          height: "16px",
          boxSizing: "border-box",
          background: "#B9A68F",
          borderTop: "3px solid #2B2A33",
          borderBottom: "3px solid #2B2A33",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "0",
          top: "668px",
          width: "1280px",
          height: "132px",
          boxSizing: "border-box",
          background: "var(--grass)",
          borderTop: "3px solid #2B2A33",
        }}
      ></div>
      <svg className="abs" style={{ left: "340px", top: "262px", zIndex: 340 }} width="110" height="80" viewBox="0 0 110 80" aria-hidden="true">
        <rect x="8" y="22" width="94" height="54" rx="6" fill="#55535E" stroke="#2B2A33" strokeWidth="3" />
        <path d="M22 70 h66 M26 60 h58 M30 50 h50 M34 40 h42" stroke="#8E9AAF" strokeWidth="5" />
        <rect x="4" y="18" width="8" height="58" rx="3" fill="#6C8FD9" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="98" y="18" width="8" height="58" rx="3" fill="#6C8FD9" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="18" y="0" width="74" height="24" rx="6" fill="#3F63B5" stroke="#2B2A33" strokeWidth="2.5" />
        <text x="55" y="17" textAnchor="middle" fontFamily="Jua, sans-serif" fontSize="12" fill="#FFFFFF">
          번화가역
        </text>
      </svg>
      <svg className="abs" style={{ left: "515px", top: "205px", zIndex: 340 }} width="140" height="135" viewBox="0 0 112 108" aria-hidden="true">
        <rect x="8" y="34" width="96" height="70" rx="6" fill="#FFF1DC" stroke="#2B2A33" strokeWidth="3" />
        <path d="M2 42 L14 18 H98 L110 42 Z" fill="#7DBB6A" />
        <path d="M30 18 L26 42 M50 18 L48 42 M66 18 L68 42 M86 18 L90 42" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M2 42 L14 18 H98 L110 42 Z" fill="none" stroke="#2B2A33" strokeWidth="3" strokeLinejoin="round" />
        <rect x="16" y="54" width="22" height="22" rx="3" fill="#CFE3FA" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="74" y="54" width="22" height="22" rx="3" fill="#CFE3FA" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="43" y="60" width="26" height="44" rx="3" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="26" y="0" width="60" height="18" rx="5" fill="#2B2A33" />
        <text x="56" y="13" textAnchor="middle" fontFamily="Jua, sans-serif" fontSize="11" fill="#FFD27A">
          사랑방 카페
        </text>
      </svg>
      <svg className="abs" style={{ left: "710px", top: "195px", zIndex: 340 }} width="160" height="145" viewBox="0 0 130 118" aria-hidden="true">
        <rect x="8" y="30" width="114" height="84" rx="6" fill="#4A3B5C" stroke="#2B2A33" strokeWidth="3" />
        <rect x="2" y="2" width="126" height="30" rx="6" fill="#2B2A33" />
        <circle cx="12" cy="17" r="3" fill="#FFD27A" />
        <circle cx="118" cy="17" r="3" fill="#FFD27A" />
        <text x="65" y="23" textAnchor="middle" fontFamily="Jua, sans-serif" fontSize="15" fill="#FFD27A">
          사랑방 영화관
        </text>
        <rect x="18" y="44" width="30" height="38" rx="3" fill="#F7CDD7" stroke="#2B2A33" strokeWidth="2.5" />
        <path d="M33 54 s-5-3-6.5-6 a3.2 3.2 0 0 1 6.5-2.6 a3.2 3.2 0 0 1 6.5 2.6 c-1.5 3-6.5 6-6.5 6z" fill="#E8607A" />
        <path d="M23 66h20M23 72h14" stroke="#2B2A33" strokeWidth="2" />
        <rect x="82" y="44" width="30" height="38" rx="3" fill="#CFE3FA" stroke="#2B2A33" strokeWidth="2.5" />
        <path d="M92 54 l10 6 l-10 6 z" fill="#2B2A33" />
        <rect x="50" y="62" width="30" height="52" rx="3" fill="#C8405E" stroke="#2B2A33" strokeWidth="2.5" />
        <path d="M65 62 v52" stroke="#2B2A33" strokeWidth="2" />
      </svg>
      <svg className="abs" style={{ left: "900px", top: "200px", zIndex: 340 }} width="120" height="140" viewBox="0 0 120 140" aria-hidden="true">
        <rect x="6" y="40" width="108" height="98" rx="6" fill="#DDF0F7" stroke="#2B2A33" strokeWidth="3" />
        <path d="M2 46 L14 22 H106 L118 46 Z" fill="#6C8FD9" stroke="#2B2A33" strokeWidth="3" strokeLinejoin="round" />
        <path d="M30 22 L26 46 M50 22 L48 46 M70 22 L72 46 M90 22 L94 46" stroke="#FFFFFF" strokeWidth="5" />
        <rect x="14" y="0" width="92" height="22" rx="6" fill="#2B2A33" />
        <text x="60" y="15" textAnchor="middle" fontFamily="Jua, sans-serif" fontSize="12" fill="#FFD27A">
          사랑방 보드게임방
        </text>
        <rect x="14" y="58" width="26" height="26" rx="5" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="2.5" transform="rotate(-8 27 71)" />
        <circle cx="21" cy="65" r="2.4" fill="#E8607A" />
        <circle cx="27" cy="71" r="2.4" fill="#E8607A" />
        <circle cx="33" cy="77" r="2.4" fill="#E8607A" />
        <rect x="80" y="58" width="26" height="26" rx="3" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="2.5" />
        <path d="M85 63h16M85 68h16M85 73h16M85 78h16M89 60v22M93 60v22M97 60v22" stroke="#F7CDD7" strokeWidth="1.6" />
        <rect x="45" y="78" width="30" height="60" rx="3" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="69" cy="110" r="2.4" fill="#FFD27A" />
      </svg>
      <svg className="abs" style={{ left: "468px", top: "196px", zIndex: 346 }} width="28" height="152" viewBox="0 0 28 152" aria-hidden="true">
        <rect x="11" y="26" width="6" height="122" fill="#55535E" stroke="#2B2A33" strokeWidth="2" />
        <rect x="6" y="144" width="16" height="6" rx="2" fill="#2B2A33" />
        <circle cx="14" cy="16" r="12" fill="#FFE08A" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="14" cy="16" r="20" fill="#FFE08A" opacity=".25" />
      </svg>
      <svg className="abs" style={{ left: "670px", top: "196px", zIndex: 346 }} width="28" height="152" viewBox="0 0 28 152" aria-hidden="true">
        <rect x="11" y="26" width="6" height="122" fill="#55535E" stroke="#2B2A33" strokeWidth="2" />
        <rect x="6" y="144" width="16" height="6" rx="2" fill="#2B2A33" />
        <circle cx="14" cy="16" r="12" fill="#FFE08A" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="14" cy="16" r="20" fill="#FFE08A" opacity=".25" />
      </svg>
      <svg className="abs" style={{ left: "874px", top: "196px", zIndex: 346 }} width="28" height="152" viewBox="0 0 28 152" aria-hidden="true">
        <rect x="11" y="26" width="6" height="122" fill="#55535E" stroke="#2B2A33" strokeWidth="2" />
        <rect x="6" y="144" width="16" height="6" rx="2" fill="#2B2A33" />
        <circle cx="14" cy="16" r="12" fill="#FFE08A" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="14" cy="16" r="20" fill="#FFE08A" opacity=".25" />
      </svg>
      <div
        className="abs"
        style={{
          left: "180px",
          top: "590px",
          width: "110px",
          height: "20px",
          boxSizing: "border-box",
          background: "#9A6B45",
          border: "2.5px solid #2B2A33",
          borderRadius: "6px",
          zIndex: 608,
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "990px",
          top: "590px",
          width: "110px",
          height: "20px",
          boxSizing: "border-box",
          background: "#9A6B45",
          border: "2.5px solid #2B2A33",
          borderRadius: "6px",
          zIndex: 608,
        }}
      ></div>
    </div>
  );
}

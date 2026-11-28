// 연습 버전 #scene-subway · #scene-street · #scene-cafe · #scene-cinema 의 정적 그림을 그대로 옮겼어요 (PRD 7. 장면 상수).
import type { ReactNode } from "react";

export function SubwayArt() {
  return (
    <div className="scene a-rumble">
      <div
        className="abs"
        style={{
          left: "0",
          top: "0",
          width: "1280px",
          height: "800px",
          background: "#3A3F4E",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "440px",
          top: "104px",
          width: "400px",
          height: "52px",
          boxSizing: "border-box",
          background: "#14161C",
          border: "3px solid #2B2A33",
          borderRadius: "10px",
          overflow: "hidden",
        }}
      >
        <div className="led">왼쪽 문은 사랑방 마을역 · 오른쪽 문은 번화가역 · 내릴 역의 문 앞에서 Space를 눌러 주세요 ♥</div>
      </div>
      <div
        className="abs"
        style={{
          left: "40px",
          top: "176px",
          width: "1200px",
          height: "510px",
          boxSizing: "border-box",
          background: "#E9EEF3",
          border: "4px solid #2B2A33",
          borderRadius: "28px",
        }}
      ></div>
      <div className="tunnel" style={{ left: "70px", top: "196px", width: "180px", height: "92px" }}>
        <span className="streak" style={{ top: "22px" }}></span>
        <span className="streak" style={{ top: "60px", animationDelay: ".6s" }}></span>
      </div>
      <div className="tunnel" style={{ left: "350px", top: "196px", width: "240px", height: "92px" }}>
        <span className="streak" style={{ top: "30px", animationDelay: ".3s" }}></span>
        <span className="streak" style={{ top: "66px", animationDelay: ".9s" }}></span>
      </div>
      <div className="tunnel" style={{ left: "610px", top: "196px", width: "240px", height: "92px" }}>
        <span className="streak" style={{ top: "18px", animationDelay: ".5s" }}></span>
        <span className="streak" style={{ top: "56px", animationDelay: "1.1s" }}></span>
      </div>
      <div className="tunnel" style={{ left: "950px", top: "196px", width: "256px", height: "92px" }}>
        <span className="streak" style={{ top: "26px", animationDelay: ".2s" }}></span>
        <span className="streak" style={{ top: "62px", animationDelay: ".8s" }}></span>
      </div>
      <div
        className="abs"
        style={{
          left: "262px",
          top: "186px",
          width: "76px",
          height: "164px",
          boxSizing: "border-box",
          display: "flex",
          gap: "3px",
          background: "#2B2A33",
          border: "3px solid #2B2A33",
          borderRadius: "8px",
        }}
      >
        <div style={{ flex: 1, position: "relative", background: "#C9D3DD" }}>
          <div
            style={{
              position: "absolute",
              left: "6px",
              right: "6px",
              top: "14px",
              height: "56px",
              background: "#1E2230",
              borderRadius: "4px",
            }}
          ></div>
        </div>
        <div style={{ flex: 1, position: "relative", background: "#C9D3DD" }}>
          <div
            style={{
              position: "absolute",
              left: "6px",
              right: "6px",
              top: "14px",
              height: "56px",
              background: "#1E2230",
              borderRadius: "4px",
            }}
          ></div>
        </div>
      </div>
      <div
        className="abs"
        style={{
          left: "862px",
          top: "186px",
          width: "76px",
          height: "164px",
          boxSizing: "border-box",
          display: "flex",
          gap: "3px",
          background: "#2B2A33",
          border: "3px solid #2B2A33",
          borderRadius: "8px",
        }}
      >
        <div style={{ flex: 1, position: "relative", background: "#C9D3DD" }}>
          <div
            style={{
              position: "absolute",
              left: "6px",
              right: "6px",
              top: "14px",
              height: "56px",
              background: "#1E2230",
              borderRadius: "4px",
            }}
          ></div>
        </div>
        <div style={{ flex: 1, position: "relative", background: "#C9D3DD" }}>
          <div
            style={{
              position: "absolute",
              left: "6px",
              right: "6px",
              top: "14px",
              height: "56px",
              background: "#1E2230",
              borderRadius: "4px",
            }}
          ></div>
        </div>
      </div>
      <div
        className="abs"
        style={{
          left: "300px",
          top: "318px",
          transform: "translateX(-50%)",
          padding: "2px 8px",
          background: "var(--leaf)",
          color: "#FFFFFF",
          borderRadius: "6px",
          fontSize: "12px",
          fontWeight: 700,
          whiteSpace: "nowrap",
        }}
      >
        사랑방 마을역
      </div>
      <div
        className="abs"
        style={{
          left: "900px",
          top: "318px",
          transform: "translateX(-50%)",
          padding: "2px 8px",
          background: "#6C8FD9",
          color: "#FFFFFF",
          borderRadius: "6px",
          fontSize: "12px",
          fontWeight: 700,
          whiteSpace: "nowrap",
        }}
      >
        번화가역
      </div>
      <div
        className="abs"
        style={{
          left: "60px",
          top: "184px",
          width: "1160px",
          height: "6px",
          background: "#9AA5B1",
          borderRadius: "3px",
        }}
      ></div>
      <svg className="strap" style={{ left: "110px", animationDelay: "0.0s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "170px", animationDelay: "0.3s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "230px", animationDelay: "0.6s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "390px", animationDelay: "0.9s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "470px", animationDelay: "0.0s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "550px", animationDelay: "0.3s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "650px", animationDelay: "0.6s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "730px", animationDelay: "0.9s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "810px", animationDelay: "0.0s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "990px", animationDelay: "0.3s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "1070px", animationDelay: "0.6s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <svg className="strap" style={{ left: "1150px", animationDelay: "0.9s" }} width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path d="M8 0 V18" stroke="#9AA5B1" strokeWidth="3" />
        <circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" strokeWidth="3" />
      </svg>
      <div className="seat" style={{ left: "70px", top: "296px", width: "180px", height: "50px" }}></div>
      <div className="seat" style={{ left: "350px", top: "296px", width: "500px", height: "50px" }}></div>
      <div
        className="seat"
        style={{
          left: "950px",
          top: "296px",
          width: "256px",
          height: "50px",
          background: "repeating-linear-gradient(90deg,#F2B6C3 0 56px,#E8A0B0 56px 60px)",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "44px",
          top: "346px",
          width: "1192px",
          height: "226px",
          background: "#D5DCE3 repeating-linear-gradient(90deg,transparent 0 79px,#C7CFD8 79px 80px)",
        }}
      ></div>
      <div className="seat" style={{ left: "70px", top: "574px", width: "490px", height: "50px" }}></div>
      <div className="seat" style={{ left: "620px", top: "574px", width: "586px", height: "50px" }}></div>
      <div className="tunnel" style={{ left: "100px", top: "630px", width: "440px", height: "40px" }}>
        <span className="streak" style={{ top: "16px", animationDelay: ".4s" }}></span>
      </div>
      <div className="tunnel" style={{ left: "640px", top: "630px", width: "540px", height: "40px" }}>
        <span className="streak" style={{ top: "16px", animationDelay: "1s" }}></span>
      </div>
      <div
        className="abs"
        style={{
          left: "444px",
          top: "300px",
          width: "16px",
          height: "172px",
          boxSizing: "border-box",
          background: "linear-gradient(90deg,#F2B640,#FFE08A,#F2B640)",
          border: "2.5px solid #2B2A33",
          borderRadius: "8px",
          zIndex: 470,
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "744px",
          top: "300px",
          width: "16px",
          height: "172px",
          boxSizing: "border-box",
          background: "linear-gradient(90deg,#F2B640,#FFE08A,#F2B640)",
          border: "2.5px solid #2B2A33",
          borderRadius: "8px",
          zIndex: 470,
        }}
      ></div>
    </div>
  );
}

export function StreetArt() {
  return (
    <div className="scene">
      <div
        className="abs"
        style={{
          left: "0",
          top: "0",
          width: "1280px",
          height: "340px",
          background: "linear-gradient(#6C5B9E,#E7A6B8)",
        }}
      ></div>
      <svg className="abs a-twinkle" style={{ left: "470px", top: "110px" }} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" />
      </svg>
      <svg className="abs a-twinkle" style={{ left: "690px", top: "84px", animationDelay: ".7s" }} width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" />
      </svg>
      <svg className="abs a-twinkle" style={{ left: "930px", top: "130px", animationDelay: "1.3s" }} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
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
      <svg className="abs" style={{ left: "905px", top: "262px", zIndex: 340 }} width="110" height="80" viewBox="0 0 110 80" aria-hidden="true">
        <rect x="4" y="30" width="102" height="46" rx="4" fill="none" stroke="#2B2A33" strokeWidth="2.5" strokeDasharray="6 5" />
        <path d="M10 76 V44 M30 76 V44 M50 76 V44 M70 76 V44 M90 76 V44" stroke="#C9A06B" strokeWidth="5" />
        <path d="M6 52 h98 M6 66 h98" stroke="#C9A06B" strokeWidth="4" />
        <rect x="22" y="2" width="66" height="30" rx="4" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="2.5" />
        <text x="55" y="22" textAnchor="middle" fontFamily="Jua, sans-serif" fontSize="12" fill="#2B2A33">
          곧 문 열어요
        </text>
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
      <svg className="abs" style={{ left: "570px", top: "466px", zIndex: 540 }} width="140" height="80" viewBox="0 0 140 80" aria-hidden="true">
        <ellipse cx="70" cy="56" rx="66" ry="22" fill="#8FCBE0" stroke="#2B2A33" strokeWidth="3" />
        <ellipse cx="70" cy="52" rx="52" ry="14" fill="#BDE3F0" />
        <rect x="62" y="18" width="16" height="36" rx="4" fill="#D5DCE3" stroke="#2B2A33" strokeWidth="2.5" />
        <path d="M70 18 C60 4 50 6 44 22 M70 18 C80 4 90 6 96 22" fill="none" stroke="#8FCBE0" strokeWidth="4" strokeLinecap="round" />
        <path d="M70 4 a6 6 0 0 1 0 12" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      </svg>
      <div
        className="abs"
        style={{
          left: "640px",
          top: "552px",
          transform: "translateX(-50%)",
          zIndex: 541,
          padding: "2px 10px",
          background: "var(--paper)",
          border: "2px solid var(--ink)",
          borderRadius: "999px",
          fontFamily: "var(--display)",
          fontSize: "13px",
          whiteSpace: "nowrap",
        }}
      >
        번화가 광장
      </div>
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
      <svg className="abs" style={{ left: "100px", top: "300px", zIndex: 360 }} width="50" height="64" viewBox="0 0 50 64" aria-hidden="true">
        <path d="M12 40 h26 l-4 22 h-18 z" fill="#C98E5A" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="25" cy="26" r="16" fill="#7DBB6A" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="18" cy="20" r="4" fill="#95CC82" />
      </svg>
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
      <span className="steam" style={{ left: "495px", top: "380px", zIndex: 431 }}></span>
      <span
        className="steam"
        style={{
          left: "521px",
          top: "378px",
          zIndex: 431,
          animationDelay: "1.1s",
        }}
      ></span>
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
      <span className="steam" style={{ left: "235px", top: "470px", zIndex: 521 }}></span>
      <span
        className="steam"
        style={{
          left: "261px",
          top: "468px",
          zIndex: 521,
          animationDelay: "1.1s",
        }}
      ></span>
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
      <span className="steam" style={{ left: "805px", top: "470px", zIndex: 521 }}></span>
      <span
        className="steam"
        style={{
          left: "831px",
          top: "468px",
          zIndex: 521,
          animationDelay: "1.1s",
        }}
      ></span>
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
    </div>
  );
}

/** 스크린과 영사기 빛은 상영 상태에 따라 바뀌어요 */
export function CinemaArt({ screen, beamOn }: { screen: ReactNode; beamOn: boolean }) {
  return (
    <div className="scene">
      <div
        className="abs"
        style={{
          left: "0",
          top: "0",
          width: "1280px",
          height: "800px",
          background: "#2E2640",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "0",
          top: "340px",
          width: "1280px",
          height: "300px",
          background: "repeating-linear-gradient(90deg,#5A2F45 0 40px,#55293F 40px 80px)",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "0",
          top: "330px",
          width: "1280px",
          height: "18px",
          boxSizing: "border-box",
          background: "#9A6B45",
          borderTop: "3px solid #2B2A33",
          borderBottom: "3px solid #2B2A33",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "0",
          top: "640px",
          width: "1280px",
          height: "160px",
          boxSizing: "border-box",
          background: "#2E2640",
          borderTop: "3px solid #2B2A33",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "270px",
          top: "40px",
          width: "70px",
          height: "296px",
          background: "repeating-linear-gradient(90deg,#C8405E 0 14px,#A8324E 14px 18px)",
          border: "3px solid #2B2A33",
          borderRadius: "0 0 30px 6px",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "880px",
          top: "40px",
          width: "70px",
          height: "296px",
          background: "repeating-linear-gradient(90deg,#C8405E 0 14px,#A8324E 14px 18px)",
          border: "3px solid #2B2A33",
          borderRadius: "0 0 6px 30px",
        }}
      ></div>
      <div
        className="abs"
        style={{
          left: "260px",
          top: "30px",
          width: "700px",
          height: "24px",
          boxSizing: "border-box",
          background: "#A8324E",
          border: "3px solid #2B2A33",
          borderRadius: "6px",
        }}
      ></div>
      {screen}
      <svg className="abs" style={{ left: "120px", top: "206px" }} width="150" height="130" viewBox="0 0 150 130" aria-hidden="true">
        <rect x="4" y="70" width="142" height="56" rx="6" fill="#FFD27A" stroke="#2B2A33" strokeWidth="3" />
        <path d="M4 86h142" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="30" y="10" width="56" height="60" rx="4" fill="#CFE3FA" fillOpacity=".7" stroke="#2B2A33" strokeWidth="3" />
        <circle cx="44" cy="54" r="7" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="1.5" />
        <circle cx="58" cy="58" r="7" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="1.5" />
        <circle cx="72" cy="52" r="7" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="1.5" />
        <circle cx="52" cy="44" r="6" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="1.5" />
        <circle cx="66" cy="40" r="6" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="1.5" />
        <path d="M100 70 l4-26 h22 l4 26 z" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="2.5" />
        <path d="M108 44 v26 M122 44 v26" stroke="#E2574C" strokeWidth="4" />
        <circle cx="108" cy="40" r="6" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="1.5" />
        <circle cx="118" cy="37" r="6" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="1.5" />
      </svg>
      <div
        className="abs"
        style={{
          left: "146px",
          top: "176px",
          padding: "2px 10px",
          background: "#2B2A33",
          color: "#FFD27A",
          borderRadius: "8px",
          fontFamily: "var(--display)",
          fontSize: "14px",
        }}
      >
        팝콘
      </div>
      <div className="cine-seat" style={{ left: "150px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "202px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "254px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "306px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "358px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "410px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "462px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "514px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "600px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "652px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "704px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "756px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "808px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "860px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "912px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "964px", top: "410px", zIndex: 440 }}></div>
      <div className="cine-seat" style={{ left: "150px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "202px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "254px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "306px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "358px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "410px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "462px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "514px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "704px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "756px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "808px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "860px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "912px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "964px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat couple" style={{ left: "600px", top: "480px", zIndex: 510 }}></div>
      <div className="cine-seat" style={{ left: "150px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "202px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "254px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "306px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "358px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "410px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "462px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "514px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "600px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "652px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "704px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "756px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "808px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "860px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "912px", top: "545px", zIndex: 575 }}></div>
      <div className="cine-seat" style={{ left: "964px", top: "545px", zIndex: 575 }}></div>
      <div
        className="abs"
        style={{
          left: "610px",
          top: "514px",
          zIndex: 511,
          padding: "0 8px",
          background: "var(--paper)",
          border: "2px solid var(--ink)",
          borderRadius: "999px",
          fontSize: "11px",
          whiteSpace: "nowrap",
        }}
      >
        커플석
      </div>
      <div className={beamOn ? "beam on" : "beam"} />
      <div
        className="abs"
        style={{
          left: "516px",
          top: "604px",
          width: "88px",
          height: "24px",
          boxSizing: "border-box",
          background: "#7DBB6A",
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
    </div>
  );
}

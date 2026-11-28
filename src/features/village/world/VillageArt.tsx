import type { Ref } from "react";
// 연습 버전 #scene-village 의 정적 그림을 그대로 옮겼어요 (PRD 7. 장면 상수 > 그리는 것).
// 좌표는 1280 × 800 마을 좌표계이고, z-index는 발 위치(y) 기준이라 캐릭터와 앞뒤가 맞아요.
export function VillageArt() {
  return (
    <>
      {/* 땅 */}
      <div className="abs" style={{ left: "0", right: "0", top: "400px", height: "64px", background: "var(--path)" }}></div>
      <div className="abs" style={{ left: "610px", top: "270px", width: "64px", height: "200px", background: "var(--path)" }}></div>
      <div className="abs" style={{ left: "0", right: "0", bottom: "170px", height: "56px", background: "var(--sand)" }}></div>
      <div className="abs" style={{ left: "0", right: "0", bottom: "0", height: "176px", background: "var(--sea)", borderTop: "4px solid var(--white)" }}></div>
      <div className="abs a-wave" style={{ left: "140px", bottom: "90px", width: "120px", height: "6px", borderRadius: "3px", background: "var(--foam)" }}></div>
      <div className="abs a-wave" style={{ left: "520px", bottom: "50px", width: "160px", height: "6px", borderRadius: "3px", background: "var(--foam)", animationDelay: "1s" }}></div>
      <div className="abs a-wave" style={{ left: "980px", bottom: "110px", width: "110px", height: "6px", borderRadius: "3px", background: "var(--foam)", animationDelay: "2s" }}></div>
      <div className="abs a-wave" style={{ left: "760px", bottom: "30px", width: "90px", height: "6px", borderRadius: "3px", background: "var(--foam)", animationDelay: ".5s" }}></div>

      {/* 나무 */}
      <svg className="abs" style={{ left: "60px", top: "150px", zIndex: 240 }} width="70" height="90" viewBox="0 0 70 90" aria-hidden="true"><rect x="30" y="55" width="10" height="30" rx="3" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2.5" /><circle cx="35" cy="38" r="30" fill="#7DBB6A" stroke="#2B2A33" strokeWidth="2.5" /><circle cx="24" cy="30" r="6" fill="#95CC82" /></svg>
      <svg className="abs" style={{ left: "400px", top: "110px", zIndex: 200 }} width="70" height="90" viewBox="0 0 70 90" aria-hidden="true"><rect x="30" y="55" width="10" height="30" rx="3" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2.5" /><circle cx="35" cy="38" r="30" fill="#7DBB6A" stroke="#2B2A33" strokeWidth="2.5" /><circle cx="24" cy="30" r="6" fill="#95CC82" /></svg>
      <svg className="abs" style={{ left: "1160px", top: "450px", zIndex: 540 }} width="70" height="90" viewBox="0 0 70 90" aria-hidden="true"><rect x="30" y="55" width="10" height="30" rx="3" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2.5" /><circle cx="35" cy="38" r="30" fill="#F2B6C3" stroke="#2B2A33" strokeWidth="2.5" /><circle cx="24" cy="30" r="6" fill="#F7CDD7" /></svg>
      <svg className="abs" style={{ left: "1000px", top: "440px", zIndex: 530 }} width="70" height="90" viewBox="0 0 70 90" aria-hidden="true"><rect x="30" y="55" width="10" height="30" rx="3" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2.5" /><circle cx="35" cy="38" r="30" fill="#F2B6C3" stroke="#2B2A33" strokeWidth="2.5" /><circle cx="24" cy="30" r="6" fill="#F7CDD7" /></svg>

      {/* 구름 · 별 */}
      <svg className="abs a-cloud" style={{ left: "0", top: "78px", opacity: ".9", zIndex: 2900, pointerEvents: "none" }} width="120" height="50" viewBox="0 0 120 50" aria-hidden="true"><path d="M20 44 a16 16 0 0 1 4 -31 a22 22 0 0 1 40 -4 a18 18 0 0 1 32 12 a12 12 0 0 1 4 23 z" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="2.5" strokeLinejoin="round" /></svg>
      <svg className="abs a-cloud" style={{ left: "0", top: "170px", opacity: ".8", zIndex: 2900, pointerEvents: "none", animationDuration: "62s", animationDelay: "-30s" }} width="90" height="38" viewBox="0 0 120 50" aria-hidden="true"><path d="M20 44 a16 16 0 0 1 4 -31 a22 22 0 0 1 40 -4 a18 18 0 0 1 32 12 a12 12 0 0 1 4 23 z" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="2.5" strokeLinejoin="round" /></svg>
      <svg className="abs a-twinkle" style={{ left: "494px", top: "120px", zIndex: 300 }} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" strokeLinejoin="round" /></svg>
      <svg className="abs a-twinkle" style={{ left: "790px", top: "150px", zIndex: 300, animationDelay: ".6s" }} width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" strokeLinejoin="round" /></svg>
      <svg className="abs a-twinkle" style={{ left: "760px", top: "84px", zIndex: 300, animationDelay: "1.2s" }} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" strokeLinejoin="round" /></svg>

      {/* 사랑방 집 */}
      <svg className="abs" style={{ left: "512px", top: "92px", zIndex: 282 }} width="260" height="190" viewBox="0 0 260 190" aria-hidden="true">
        <rect x="34" y="78" width="192" height="106" rx="6" fill="#FFF1DC" stroke="#2B2A33" strokeWidth="3" />
        <path d="M14 84 L130 14 L246 84 Z" fill="#C8405E" stroke="#2B2A33" strokeWidth="3" strokeLinejoin="round" />
        <rect x="108" y="116" width="44" height="68" rx="22" fill="#9A6B45" stroke="#2B2A33" strokeWidth="3" />
        <rect x="54" y="106" width="36" height="32" rx="4" fill="#FFD27A" stroke="#2B2A33" strokeWidth="3" />
        <rect x="170" y="106" width="36" height="32" rx="4" fill="#FFD27A" stroke="#2B2A33" strokeWidth="3" />
        <path d="M130 66 s-11-7-14-13 a7 7 0 0 1 14-6 a7 7 0 0 1 14 6 c-3 6-14 13-14 13z" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="2.5" />
      </svg>
      <div className="label" style={{ left: "590px", top: "70px", fontSize: "18px", zIndex: 283 }}>사랑방</div>

      {/* 사랑방 주인 */}
      <svg className="abs" style={{ left: "470px", top: "236px", zIndex: 292, animation: "bob 1.6s ease-in-out infinite" }} width="44" height="56" viewBox="0 0 44 56" aria-hidden="true"><ellipse cx="22" cy="53" rx="14" ry="3" fill="#2B2A33" opacity=".15" /><rect x="9" y="28" width="26" height="22" rx="10" fill="#6C8FD9" stroke="#2B2A33" strokeWidth="2.5" /><circle cx="22" cy="20" r="15" fill="#FFE3CC" stroke="#2B2A33" strokeWidth="2.5" /><circle cx="16.5" cy="20" r="2" fill="#2B2A33" /><circle cx="27.5" cy="20" r="2" fill="#2B2A33" /><ellipse cx="13" cy="25" rx="3" ry="1.8" fill="#F4A3B4" /><ellipse cx="31" cy="25" rx="3" ry="1.8" fill="#F4A3B4" /><path d="M6 16 Q22 -4 38 16 L36 8 Q22 -10 8 8 Z" fill="#7A5C48" stroke="#2B2A33" strokeWidth="2" /></svg>
      <div className="abs" style={{ left: "478px", top: "296px", zIndex: 293, padding: "2px 8px", background: "#FFFFFF", border: "2px solid #2B2A33", borderRadius: "999px", fontSize: "12px", whiteSpace: "nowrap" }}>사랑방 주인</div>

      {/* 우체통 */}
      <div className="abs a-ringpulse" style={{ left: "182px", top: "380px", width: "108px", height: "30px", boxSizing: "border-box", border: "3px dashed #F2B640", borderRadius: "50%", background: "rgba(255,210,122,.35)", zIndex: 1 }}></div>
      <svg className="abs" style={{ left: "196px", top: "286px", zIndex: 398 }} width="80" height="112" viewBox="0 0 80 112" aria-hidden="true">
        <rect x="34" y="56" width="12" height="52" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2.5" />
        <path d="M10 60 V30 a30 26 0 0 1 60 0 V60 Z" fill="#E2574C" stroke="#2B2A33" strokeWidth="3" strokeLinejoin="round" />
        <rect x="24" y="30" width="32" height="6" rx="3" fill="#2B2A33" />
        <rect x="66" y="14" width="4" height="26" fill="#2B2A33" />
        <path d="M70 14 h12 v10 h-12 z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="2" />
      </svg>
      <div className="label" style={{ left: "176px", top: "250px", zIndex: 399 }}>우체통</div>

      {/* 게시판 */}
      <svg className="abs" style={{ left: "820px", top: "258px", zIndex: 394 }} width="160" height="136" viewBox="0 0 160 136" aria-hidden="true">
        <rect x="22" y="70" width="10" height="62" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="128" y="70" width="10" height="62" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="6" y="6" width="148" height="92" rx="8" fill="#D9A066" stroke="#2B2A33" strokeWidth="3" />
        <rect x="20" y="20" width="34" height="30" rx="3" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="2" transform="rotate(-4 37 35)" />
        <rect x="62" y="18" width="34" height="30" rx="3" fill="#F7CDD7" stroke="#2B2A33" strokeWidth="2" transform="rotate(3 79 33)" />
        <rect x="106" y="22" width="34" height="30" rx="3" fill="#FFF1B8" stroke="#2B2A33" strokeWidth="2" transform="rotate(-2 123 37)" />
        <rect x="38" y="56" width="34" height="30" rx="3" fill="#CFE3FA" stroke="#2B2A33" strokeWidth="2" transform="rotate(2 55 71)" />
        <rect x="84" y="58" width="34" height="30" rx="3" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="2" transform="rotate(-3 101 73)" />
      </svg>
      <div className="label" style={{ left: "834px", top: "218px", zIndex: 395 }}>사랑방 게시판</div>
      <div className="abs a-bounce" style={{ left: "976px", top: "244px", zIndex: 396, width: "30px", height: "30px", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--honey)", border: "2.5px solid var(--ink)", borderRadius: "50%", fontFamily: "var(--display)", fontSize: "18px" }}>!</div>

      {/* 주크박스 */}
      <svg className="abs" style={{ left: "80px", top: "448px", zIndex: 546 }} width="72" height="98" viewBox="0 0 72 98" aria-hidden="true">
        <path d="M6 40 a30 30 0 0 1 60 0 V92 H6 Z" fill="#C8405E" stroke="#2B2A33" strokeWidth="3" strokeLinejoin="round" />
        <path d="M14 42 a22 22 0 0 1 44 0 V54 H14 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="36" cy="44" r="7" fill="#2B2A33" /><circle cx="36" cy="44" r="2" fill="#FFD27A" />
        <rect x="14" y="60" width="44" height="22" rx="4" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="2.5" />
        <path d="M20 66h32M20 71h32M20 76h32" stroke="#2B2A33" strokeWidth="1.5" />
        <rect x="4" y="90" width="64" height="6" rx="2" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2" />
      </svg>
      <svg className="abs a-note" style={{ left: "140px", top: "452px", zIndex: 547 }} width="16" height="20" viewBox="0 0 16 20" aria-hidden="true"><path d="M6 15 V3 l8 -2 v4 l-8 2" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinejoin="round" /><ellipse cx="4" cy="15" rx="3.5" ry="2.8" fill="#E8607A" stroke="#2B2A33" strokeWidth="1.5" /></svg>
      <svg className="abs a-note" style={{ left: "96px", top: "444px", zIndex: 547, animationDelay: "1.2s" }} width="14" height="18" viewBox="0 0 16 20" aria-hidden="true"><path d="M6 15 V3 l8 -2 v4 l-8 2" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinejoin="round" /><ellipse cx="4" cy="15" rx="3.5" ry="2.8" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" /></svg>
      <div className="label" style={{ left: "40px", top: "412px", zIndex: 548 }}>사랑 노래 주크박스</div>

      {/* 사랑 점집 */}
      <svg className="abs" style={{ left: "720px", top: "470px", zIndex: 556 }} width="92" height="88" viewBox="0 0 92 88" aria-hidden="true">
        <path d="M8 82 L46 8 L84 82 Z" fill="#A77BD9" />
        <path d="M46 8 L30 82 M46 8 L62 82" stroke="#F7CDD7" strokeWidth="7" />
        <path d="M8 82 L46 8 L84 82 Z" fill="none" stroke="#2B2A33" strokeWidth="3" strokeLinejoin="round" />
        <path d="M36 82 Q46 52 56 82 Z" fill="#2B2A33" />
        <path d="M46 0 L48 6 L54 8 L48 10 L46 16 L44 10 L38 8 L44 6 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="72" y="78" width="14" height="6" rx="2" fill="#9A6B45" stroke="#2B2A33" strokeWidth="2" />
        <circle cx="79" cy="70" r="9" fill="#CFE3FA" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="76" cy="67" r="2.5" fill="#FFFFFF" />
      </svg>
      <svg className="abs a-twinkle" style={{ left: "704px", top: "488px", zIndex: 557, animationDelay: ".4s" }} width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" strokeLinejoin="round" /></svg>
      <svg className="abs a-twinkle" style={{ left: "812px", top: "500px", zIndex: 557, animationDelay: "1s" }} width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" strokeWidth="1.5" strokeLinejoin="round" /></svg>
      <div className="label" style={{ left: "716px", top: "436px", zIndex: 558 }}>사랑 점집</div>

      {/* 지하철역 */}
      <svg className="abs" style={{ left: "338px", top: "470px", zIndex: 548 }} width="110" height="80" viewBox="0 0 110 80" aria-hidden="true">
        <rect x="8" y="22" width="94" height="54" rx="6" fill="#55535E" stroke="#2B2A33" strokeWidth="3" />
        <path d="M22 70 h66 M26 60 h58 M30 50 h50 M34 40 h42" stroke="#8E9AAF" strokeWidth="5" />
        <rect x="4" y="18" width="8" height="58" rx="3" fill="#7DBB6A" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="98" y="18" width="8" height="58" rx="3" fill="#7DBB6A" stroke="#2B2A33" strokeWidth="2.5" />
        <rect x="24" y="0" width="62" height="24" rx="6" fill="#2E9E5B" stroke="#2B2A33" strokeWidth="2.5" />
        <circle cx="36" cy="12" r="6.5" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="1.5" />
        <path d="M36 15 s-3-2-3.8-3.8 a1.9 1.9 0 0 1 3.8-1.4 a1.9 1.9 0 0 1 3.8 1.4 c-.8 1.8-3.8 3.8-3.8 3.8z" fill="#E8607A" />
        <text x="62" y="17" textAnchor="middle" fontFamily="Jua, sans-serif" fontSize="12" fill="#FFFFFF">사랑역</text>
      </svg>
      <div className="label" style={{ left: "350px", top: "432px", zIndex: 549 }}>지하철역</div>

      {/* 바닷가 */}
      <svg className="abs a-bottle" style={{ left: "340px", bottom: "92px", zIndex: 700 }} width="26" height="40" viewBox="0 0 26 40" aria-hidden="true"><rect x="9" y="2" width="8" height="8" rx="2" fill="#B07A4C" stroke="#2B2A33" strokeWidth="2" /><path d="M8 10 h10 v4 q6 4 6 10 v10 a4 4 0 0 1 -4 4 h-14 a4 4 0 0 1 -4 -4 v-10 q0 -6 6 -10 z" fill="#D6F0E4" stroke="#2B2A33" strokeWidth="2.2" /><rect x="7" y="20" width="12" height="12" rx="2" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="1.5" /></svg>
      <svg className="abs a-bottle" style={{ left: "700px", bottom: "74px", zIndex: 700, animationDelay: ".8s" }} width="26" height="40" viewBox="0 0 26 40" aria-hidden="true"><rect x="9" y="2" width="8" height="8" rx="2" fill="#B07A4C" stroke="#2B2A33" strokeWidth="2" /><path d="M8 10 h10 v4 q6 4 6 10 v10 a4 4 0 0 1 -4 4 h-14 a4 4 0 0 1 -4 -4 v-10 q0 -6 6 -10 z" fill="#D6F0E4" stroke="#2B2A33" strokeWidth="2.2" /><rect x="7" y="20" width="12" height="12" rx="2" fill="#F7CDD7" stroke="#2B2A33" strokeWidth="1.5" /></svg>
      <svg className="abs a-bottle" style={{ left: "870px", bottom: "120px", zIndex: 700, animationDelay: "1.6s" }} width="26" height="40" viewBox="0 0 26 40" aria-hidden="true"><rect x="9" y="2" width="8" height="8" rx="2" fill="#B07A4C" stroke="#2B2A33" strokeWidth="2" /><path d="M8 10 h10 v4 q6 4 6 10 v10 a4 4 0 0 1 -4 4 h-14 a4 4 0 0 1 -4 -4 v-10 q0 -6 6 -10 z" fill="#D6F0E4" stroke="#2B2A33" strokeWidth="2.2" /><rect x="7" y="20" width="12" height="12" rx="2" fill="#FFF8EE" stroke="#2B2A33" strokeWidth="1.5" /></svg>
      <div className="label" style={{ left: "520px", top: "642px", zIndex: 701 }}>유리병 바닷가</div>
    </>
  );
}

/**
 * 사랑방 주인 말풍선. 주인 근처(게임 루프가 거리를 재요)에 가면 나타나고 멀어지면 사라져요.
 * 주인 왼쪽 빈 잔디에 띄우고 오른쪽 꼬리로 주인을 가리켜서, 집 · 우체통 안내 · 이름표를 가리지 않아요.
 */
export function NpcBubble({ met, ref }: { met: boolean; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} id="npcBubble" className="abs npc-bubble" style={{ left: 302, top: 214, zIndex: 285, width: 166 }}>
      <div style={{ fontFamily: "var(--display)", fontSize: 13, color: "var(--rose-dark)", marginBottom: 2 }}>사랑방 주인</div>
      {met ? "또 왔네요! Space를 누르면 사랑방 이야기를 다시 들려줄게요." : "어서 와요! 저한테 와서 Space를 누르면 사랑방 이야기를 들려줄게요."}
      <svg className="npc-tail" width="16" height="22" viewBox="0 0 16 22" aria-hidden="true">
        <path d="M1 1 L15 11 L1 21" fill="#FFFFFF" stroke="#2B2A33" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="0" y="3" width="3" height="16" fill="#FFFFFF" />
      </svg>
    </div>
  );
}

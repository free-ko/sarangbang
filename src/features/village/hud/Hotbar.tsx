import { HeartIcon } from "@/shared/ui/icons";

export type HotbarKey = "1" | "2" | "3" | "4" | "5" | "6" | "7";

/** 핫바 7칸 (PRD 7. 이동 메뉴): 1 편지 · 2 유리병 · 3 게시판 · 4 감정 · 5 노래 · 6 운세 · 7 이동 */
export function Hotbar({ onAct }: { onAct: (key: HotbarKey) => void }) {
  return (
    <div className="hud hotbar" style={{ left: "50%", bottom: 20, marginLeft: -239 }}>
      <button type="button" className="slot" aria-label="편지 쓰기, 단축키 1" onClick={() => onAct("1")}>
        <span className="num">1</span>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
        편지
      </button>
      <button type="button" className="slot" aria-label="유리병 줍기, 단축키 2" onClick={() => onAct("2")}>
        <span className="num">2</span>
        <svg width="16" height="24" viewBox="0 0 26 40" aria-hidden="true">
          <rect x="9" y="2" width="8" height="8" rx="2" fill="#B07A4C" stroke="#2B2A33" strokeWidth="2.5" />
          <path d="M8 10 h10 v4 q6 4 6 10 v10 a4 4 0 0 1 -4 4 h-14 a4 4 0 0 1 -4 -4 v-10 q0 -6 6 -10 z" fill="#D6F0E4" stroke="#2B2A33" strokeWidth="2.5" />
        </svg>
        유리병
      </button>
      <button type="button" className="slot" aria-label="게시판, 단축키 3" onClick={() => onAct("3")}>
        <span className="num">3</span>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M7 16v5M17 16v5M7 8h4M13 11h4" />
        </svg>
        게시판
      </button>
      <button type="button" className="slot" aria-label="감정 표현, 단축키 4" onClick={() => onAct("4")}>
        <span className="num">4</span>
        <HeartIcon size={22} />
        감정
      </button>
      <button type="button" className="slot" aria-label="오늘의 사랑 노래, 단축키 5" onClick={() => onAct("5")}>
        <span className="num">5</span>
        <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="#2B2A33" />
          <circle cx="24" cy="24" r="9" fill="#E8607A" />
          <circle cx="24" cy="24" r="2.5" fill="#FFF8EE" />
        </svg>
        노래
      </button>
      <button type="button" className="slot" aria-label="사랑 운세, 단축키 6" onClick={() => onAct("6")}>
        <span className="num">6</span>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="11" r="8" fill="#CFE3FA" stroke="#2B2A33" strokeWidth="2" />
          <rect x="7" y="18" width="10" height="4" rx="1.5" fill="#9A6B45" stroke="#2B2A33" strokeWidth="1.6" />
          <circle cx="9.5" cy="8.5" r="2" fill="#FFFFFF" />
        </svg>
        운세
      </button>
      <button type="button" className="slot" aria-label="이동하기, 단축키 7" onClick={() => onAct("7")}>
        <span className="num">7</span>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#D6F0E4" />
          <path d="M9 4v14M15 6v14" />
        </svg>
        <span>이동</span>
      </button>
    </div>
  );
}

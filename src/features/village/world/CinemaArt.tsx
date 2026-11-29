import type { ReactNode } from "react";

interface ICinemaArtProps {
  screen: ReactNode;
  isBeamOn: boolean;
}

export function CinemaArt({ screen, isBeamOn }: ICinemaArtProps) {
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
      <div className={isBeamOn ? "beam on" : "beam"} />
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

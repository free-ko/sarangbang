import type { Ref } from "react";

/**
 * 사랑방 마을 미니맵 (US-16). 내 위치(분홍 점)와 다른 참여자(흰 점)는 게임 루프가 left · top을 직접 바꿔요.
 * peerDotRef(sid)로 점 요소를 넘겨받아요.
 */
export function Minimap({ meDotRef, peers, peerDotRef }: { meDotRef: Ref<HTMLSpanElement>; peers: string[]; peerDotRef: (sid: string) => Ref<HTMLSpanElement> }) {
  return (
    <div className="hud hud-opt card" style={{ right: 24, top: 84, width: 220, boxSizing: "border-box", padding: 8, borderRadius: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "0 2px 6px", fontFamily: "var(--display)", fontSize: 13 }}>
        <span>사랑방 마을</span>
        <span style={{ color: "var(--ink-soft)" }}>미니맵</span>
      </div>
      <div style={{ position: "relative", height: 120, overflow: "hidden", background: "var(--grass)", border: "2px solid var(--ink)", borderRadius: 8 }}>
        <div className="abs" style={{ left: 0, right: 0, top: "52%", height: "8%", background: "var(--path)" }} />
        <div className="abs" style={{ left: 0, right: 0, bottom: 0, height: "22%", background: "var(--sea)" }} />
        <div className="abs" style={{ left: "45%", top: "14%", width: "11%", height: "15%", background: "var(--rose)", border: "1.5px solid var(--ink)", borderRadius: 3 }} />
        <div className="abs" style={{ left: "16%", top: "38%", width: "5%", height: "10%", background: "#E2574C", border: "1.5px solid var(--ink)", borderRadius: 3 }} />
        <div className="abs" style={{ left: "65%", top: "36%", width: "10%", height: "10%", background: "var(--wood)", border: "1.5px solid var(--ink)", borderRadius: 2 }} />
        <div className="abs" style={{ left: "6%", top: "56%", width: "5%", height: "12%", background: "var(--rose-soft)", border: "1.5px solid var(--ink)", borderRadius: 3 }} />
        <div className="abs" style={{ left: "57%", top: "60%", width: "6%", height: "10%", background: "#A77BD9", border: "1.5px solid var(--ink)", borderRadius: 3 }} />
        <div className="abs" style={{ left: "27%", top: "60%", width: "7%", height: "8%", background: "var(--leaf)", border: "1.5px solid var(--ink)", borderRadius: 3 }} />
        {peers.map((sid) => (
          <span
            key={sid}
            ref={peerDotRef(sid)}
            className="abs"
            hidden
            style={{ width: 8, height: 8, margin: "-4px 0 0 -4px", background: "#FFFFFF", border: "1.5px solid var(--ink)", borderRadius: "50%", zIndex: 1 }}
          />
        ))}
        <span ref={meDotRef} className="abs a-ringpulse" style={{ width: 11, height: 11, margin: "-6px 0 0 -6px", background: "var(--heart)", border: "2px solid var(--ink)", borderRadius: "50%", zIndex: 2 }} />
      </div>
    </div>
  );
}

const keyStyle = { border: "2px solid var(--ink)", height: 26 };

export function KeyGuide() {
  return (
    <div className="hud hud-opt" style={{ right: 24, bottom: 20, display: "flex", alignItems: "center", gap: 14, padding: "10px 14px", background: "rgba(255,248,238,.94)", border: "2.5px solid var(--ink)", borderRadius: 14, fontSize: 13 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,26px)", gridTemplateRows: "repeat(2,26px)", gap: 3 }}>
        <span />
        <span className="key" style={keyStyle}>↑</span>
        <span />
        <span className="key" style={keyStyle}>←</span>
        <span className="key" style={keyStyle}>↓</span>
        <span className="key" style={keyStyle}>→</span>
      </div>
      <div style={{ lineHeight: 1.6 }}>
        <div>방향키로 걸어 다녀요</div>
        <div>
          장소 앞에서 <b>Space</b>를 눌러요
        </div>
      </div>
    </div>
  );
}

const keyStyle = { border: "2px solid var(--ink)", height: 26 };

/** 조작법 설명 (오른쪽 메뉴의 조작법 칸) */
export function KeyGuideBody() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 13 }}>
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
        <div>
          <b>Enter</b> 채팅 · <b>1~7</b> 바로가기 · <b>ESC</b> 창 닫기
        </div>
      </div>
    </div>
  );
}

"use client";

import type { TChannelStatus } from "../realtime";

interface IConnectionNoticeProps {
  status: TChannelStatus;
}

export function ConnectionNotice({ status }: IConnectionNoticeProps) {
  if (status === "offline") {
    return (
      <div className="confirm" role="status">
        <span>연결이 끊겼어요. 다시 연결하고 있어요</span>
      </div>
    );
  }
  if (status !== "full") return null;
  return (
    <div className="modal">
      <div className="panel" role="alertdialog" aria-modal="true" style={{ alignItems: "center", textAlign: "center" }}>
        <h2 style={{ margin: 0, fontFamily: "var(--display)", fontWeight: 400, fontSize: 26 }}>지금 마을이 가득 찼어요</h2>
        <p style={{ margin: 0 }}>잠시 뒤에 다시 와 주세요.</p>
        <button type="button" className="btn primary" onClick={() => window.location.reload()}>
          다시 들어가 보기
        </button>
      </div>
    </div>
  );
}

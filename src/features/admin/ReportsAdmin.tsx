"use client";

import { useEffect, useState } from "react";
import { adminUserReports } from "@/features/chat";

type TUserReportRow = Awaited<ReturnType<typeof adminUserReports>>[number];

/** 사람 신고 목록. 신고 당시 닉네임 · 사유 · 그 사람이 받은 신고 수만 보여요 (사용자 id 없음) */
export function ReportsAdmin() {
  const [rows, setRows] = useState<TUserReportRow[] | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open || rows) return;
    adminUserReports(50)
      .then(setRows)
      .catch(() => setRows([]));
  }, [open, rows]);

  return (
    <details className="card" style={{ padding: 16 }} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary style={{ fontFamily: "var(--display)", fontSize: 20, cursor: "pointer" }}>사람 신고</summary>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
        {!rows && <p className="small">불러오는 중이에요…</p>}
        {rows?.length === 0 && <p className="small">아직 신고가 없어요.</p>}
        {rows?.map((r) => (
          <div key={r.id} className="row-between" style={{ gap: 10 }}>
            <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
              <b>{r.nickname}</b> {r.reason ? `· ${r.reason}` : "· 사유 없음"}
            </span>
            <span className="tagpill" style={{ background: r.total >= 3 ? "var(--rose-soft)" : undefined }}>
              누적 {r.total}명
            </span>
          </div>
        ))}
        <p className="small" style={{ margin: 0 }}>
          신고한 사람 화면에서는 그 사람이 자동으로 안 보기 돼요. 운영자 화면에서는 신고 당시 닉네임만 보여요.
        </p>
      </div>
    </details>
  );
}

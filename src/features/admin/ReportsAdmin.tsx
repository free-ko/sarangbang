"use client";

import { useEffect, useState, type SyntheticEvent } from "react";
import { adminUserReports } from "@/features/chat";

const REPORT_FETCH_LIMIT = 50;
const HIGHLIGHT_REPORT_TOTAL = 3;

type TUserReportRow = Awaited<ReturnType<typeof adminUserReports>>[number];

// [정책]: 사람 신고는 신고 당시 닉네임 · 사유 · 받은 신고 수만 보여 주고, 사용자 id는 내려받지 않아요.
export function ReportsAdmin() {
  const [rows, setRows] = useState<TUserReportRow[] | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const handleToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
    setIsOpen(event.currentTarget.open);
  };

  useEffect(
    function loadReportsWhenOpened() {
      if (!isOpen || rows) return;
      adminUserReports(REPORT_FETCH_LIMIT)
        .then(setRows)
        .catch(() => setRows([]));
    },
    [isOpen, rows],
  );

  return (
    <details className="card" style={{ padding: 16 }} onToggle={handleToggle}>
      <summary style={{ fontFamily: "var(--display)", fontSize: 20, cursor: "pointer" }}>사람 신고</summary>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
        {!rows && <p className="small">불러오는 중이에요…</p>}
        {rows?.length === 0 && <p className="small">아직 신고가 없어요.</p>}
        {rows?.map((row) => (
          <div key={row.id} className="row-between" style={{ gap: 10 }}>
            <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
              <b>{row.nickname}</b> {row.reason ? `· ${row.reason}` : "· 사유 없음"}
            </span>
            <span className="tagpill" style={{ background: row.total >= HIGHLIGHT_REPORT_TOTAL ? "var(--rose-soft)" : undefined }}>
              누적 {row.total}명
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

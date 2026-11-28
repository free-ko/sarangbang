"use client";

import { useEffect, useState } from "react";
import { adminDeleteChat, adminListChat } from "@/features/chat/chat";
import { CHAT_TAG } from "@/features/village/world/constants";

type Row = Awaited<ReturnType<typeof adminListChat>>[number];

/** 최근 채팅 (24시간 보관). 운영자가 문제 되는 줄을 지울 수 있어요. 글쓴이는 보이지 않아요 */
export function ChatAdmin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [open, setOpen] = useState(false);
  const load = () =>
    adminListChat(100)
      .then(setRows)
      .catch(() => setRows([]));
  useEffect(() => {
    if (open && !rows) void load();
  }, [open, rows]);

  return (
    <details className="card" style={{ padding: 16 }} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary style={{ fontFamily: "var(--display)", fontSize: 20, cursor: "pointer" }}>최근 채팅 (24시간 보관)</summary>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10, maxHeight: 360, overflow: "auto" }}>
        {!rows && <p className="small">불러오는 중이에요…</p>}
        {rows?.length === 0 && <p className="small">최근 채팅이 없어요.</p>}
        {rows?.map((r) => (
          <div key={r.id} className="row-between" style={{ gap: 10, opacity: r.deleted ? 0.45 : 1 }}>
            <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
              <span className="tagpill">{CHAT_TAG[r.scene]}</span> <b>{r.nickname}</b> {r.body}
            </span>
            {!r.deleted && (
              <button
                type="button"
                className="btn small"
                onClick={async () => {
                  await adminDeleteChat(r.id).catch(() => {});
                  void load();
                }}
              >
                지우기
              </button>
            )}
          </div>
        ))}
      </div>
    </details>
  );
}

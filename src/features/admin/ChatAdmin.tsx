"use client";

import { useEffect, useState, type SyntheticEvent } from "react";
import { adminDeleteChat, adminListChat } from "@/features/chat";
import { CHAT_TAG } from "@/entities/scene";

const CHAT_FETCH_LIMIT = 100;

type TChatAdminRow = Awaited<ReturnType<typeof adminListChat>>[number];

// [정책]: 최근 채팅은 24시간만 보관하고, 운영자 화면에도 글쓴이를 보여 주지 않아요.
export function ChatAdmin() {
  const [rows, setRows] = useState<TChatAdminRow[] | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const loadChat = () =>
    adminListChat(CHAT_FETCH_LIMIT)
      .then(setRows)
      .catch(() => setRows([]));

  const handleToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
    setIsOpen(event.currentTarget.open);
  };

  const handleDeleteClick = async (chatId: TChatAdminRow["id"]) => {
    await adminDeleteChat(chatId).catch(() => {});
    void loadChat();
  };

  useEffect(
    function loadChatWhenOpened() {
      if (isOpen && !rows) void loadChat();
    },
    [isOpen, rows],
  );

  return (
    <details className="card" style={{ padding: 16 }} onToggle={handleToggle}>
      <summary style={{ fontFamily: "var(--display)", fontSize: 20, cursor: "pointer" }}>최근 채팅 (24시간 보관)</summary>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10, maxHeight: 360, overflow: "auto" }}>
        {!rows && <p className="small">불러오는 중이에요…</p>}
        {rows?.length === 0 && <p className="small">최근 채팅이 없어요.</p>}
        {rows?.map((row) => (
          <div key={row.id} className="row-between" style={{ gap: 10, opacity: row.is_deleted ? 0.45 : 1 }}>
            <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
              <span className="tagpill">{CHAT_TAG[row.scene]}</span> <b>{row.nickname}</b> {row.body}
            </span>
            {!row.is_deleted && (
              <button type="button" className="btn small" onClick={() => handleDeleteClick(row.id)}>
                지우기
              </button>
            )}
          </div>
        ))}
      </div>
    </details>
  );
}

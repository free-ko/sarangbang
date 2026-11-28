"use client";

import { useCallback, useEffect, useState } from "react";
import { callRpc } from "@/shared/supabase/rpc";
import { errorText } from "@/features/letters/api";
import Link from "next/link";
import { adminStopCinema } from "@/features/cinema/cinema";
import { StatsPanel } from "./StatsPanel";
import { ChatAdmin } from "./ChatAdmin";
import { ReportsAdmin } from "./ReportsAdmin";

type AdminReply = { id: string; body: string; author_nickname: string; deleted: boolean };
type AdminLetter = {
  id: string;
  category: string;
  body: string;
  author_nickname: string;
  hearts: number;
  report_count: number;
  hidden_by_reports: boolean;
  deleted: boolean;
  replies: AdminReply[];
};

const PAGE = 50;

/** 운영자 화면 (US-09). 신고 많은 순으로 보여 주고, 글쓴이 정보는 없어요 (R-05) */
export function AdminBoard() {
  const [list, setList] = useState<AdminLetter[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const load = useCallback(async (offset: number) => {
    try {
      const page = await callRpc<AdminLetter[]>("admin_list", { p_limit: PAGE, p_offset: offset });
      setList((prev) => (offset === 0 ? page : [...(prev ?? []), ...page]));
      setHasMore(page.length === PAGE);
      setError(null);
    } catch (e) {
      setError(errorText(e));
    }
  }, []);

  useEffect(() => {
    // 처음 한 번 불러와요
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(0);
  }, [load]);

  const remove = async (kind: "letter" | "reply", id: string) => {
    if (!window.confirm(kind === "letter" ? "이 편지를 지울까요? 모든 참여자 화면에서 사라져요." : "이 답장을 지울까요?")) return;
    try {
      await callRpc(kind === "letter" ? "admin_delete_letter" : "admin_delete_reply", { p_id: id });
      setList((prev) =>
        (prev ?? []).map((l) =>
          kind === "letter"
            ? l.id === id
              ? { ...l, deleted: true }
              : l
            : { ...l, replies: l.replies.map((r) => (r.id === id ? { ...r, deleted: true } : r)) },
        ),
      );
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <div className="wrap" style={{ maxWidth: 900 }}>
      <div className="row-between">
        <h1 style={{ margin: 0, fontFamily: "var(--display)", fontWeight: 400, fontSize: 28 }}>사랑방 운영자</h1>
        <Link className="btn small" href="/">
          마을로 돌아가기
        </Link>
      </div>
      <StatsPanel />
      <ChatAdmin />
      <ReportsAdmin />
      <div className="card row-between" style={{ padding: 16, gap: 12, flexWrap: "wrap" }}>
        <span>영화관에 맞지 않는 영상이 상영 중이면 멈추고 내릴 수 있어요. 누가 올렸는지는 볼 수 없어요 (R-38).</span>
        <button
          type="button"
          className="btn small"
          onClick={async () => {
            try {
              await adminStopCinema();
              window.alert("상영을 멈추고 영상을 내렸어요. 영화관에 다시 들어오는 사람부터 빈 스크린이 보여요.");
            } catch (e) {
              setError(errorText(e));
            }
          }}
        >
          영화관 상영 멈추기
        </button>
      </div>
      <p className="note">신고가 많은 글부터 보여요. 운영자도 글쓴이는 볼 수 없어요. 지운 글은 모든 참여자 화면에서 사라지고 기록만 남아요.</p>
      {error && <p className="err">{error}</p>}
      {!list && !error && <p className="small">불러오는 중이에요…</p>}
      {list?.length === 0 && <p>아직 편지가 없어요.</p>}
      {list?.map((l) => (
        <div key={l.id} className="card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10, opacity: l.deleted ? 0.5 : 1 }}>
          <div className="row-between">
            <span style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              <span className="tagpill">{l.category}</span>
              {l.report_count > 0 && (
                <span className="hot" style={{ fontSize: 12 }}>
                  신고 {l.report_count}
                </span>
              )}
              {l.hidden_by_reports && <span className="status">신고로 숨김</span>}
              {l.deleted && <span className="status">지움</span>}
            </span>
            <span className="small">
              {l.author_nickname} · 공감 {l.hearts}
            </span>
          </div>
          <div className="letter-body" style={{ lineHeight: 1.6 }}>
            {l.body}
          </div>
          {l.replies.map((r) => (
            <div key={r.id} className="reply row-between" style={{ background: "var(--white)", opacity: r.deleted ? 0.5 : 1 }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                {r.body}
                <div className="who">
                  {r.author_nickname}
                  {r.deleted ? " · 지움" : ""}
                </div>
              </span>
              {!r.deleted && (
                <button type="button" className="btn small" onClick={() => remove("reply", r.id)}>
                  답장 지우기
                </button>
              )}
            </div>
          ))}
          {!l.deleted && (
            <div className="actions">
              <button type="button" className="btn small" onClick={() => remove("letter", l.id)}>
                편지 지우기
              </button>
            </div>
          )}
        </div>
      ))}
      {hasMore && (
        <button type="button" className="btn small" onClick={() => load(list?.length ?? 0)}>
          더 불러오기
        </button>
      )}
    </div>
  );
}

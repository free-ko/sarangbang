"use client";

import { useEffect, useState } from "react";
import { callRpc } from "@/shared/supabase";

interface IAdminStats {
  dau: number;
  wau: number;
  mau: number;
  total_users: number;
  new_today: number;
  letters_today: number;
  replies_today: number;
  wishes_total: number;
  daily: { day: string; users: number }[];
}

/**
 * 방문 통계 (운영자만). 접속 기록(visits)은 사람마다 하루 한 줄이라 DAU · WAU · MAU를 셀 수 있어요.
 * 누가 들어왔는지는 보여 주지 않고 숫자만 보여요.
 */
export function StatsPanel() {
  const [s, setS] = useState<IAdminStats | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    callRpc<IAdminStats>("admin_stats")
      .then(setS)
      .catch(() => setErr(true));
  }, []);

  if (err) return <p className="small">통계를 불러오지 못했어요. 0007 SQL을 실행했는지 확인해 주세요.</p>;
  if (!s) return <p className="small">통계를 불러오는 중이에요…</p>;
  const max = Math.max(1, ...s.daily.map((d) => d.users));
  const tiles: [string, number][] = [
    ["오늘 방문 (DAU)", s.dau],
    ["최근 7일 (WAU)", s.wau],
    ["최근 30일 (MAU)", s.mau],
    ["전체 가입", s.total_users],
    ["오늘 새로 가입", s.new_today],
    ["오늘 편지", s.letters_today],
    ["오늘 답장", s.replies_today],
    ["트리 소원", s.wishes_total],
  ];

  return (
    <div className="card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontFamily: "var(--display)", fontSize: 20 }}>방문 통계</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 10 }}>
        {tiles.map(([k, v]) => (
          <div key={k} style={{ padding: "10px 12px", border: "2px solid var(--ink)", borderRadius: 12, background: "var(--white)" }}>
            <div className="small">{k}</div>
            <div style={{ fontFamily: "var(--display)", fontSize: 26 }}>{v}</div>
          </div>
        ))}
      </div>
      <div>
        <div className="small" style={{ marginBottom: 6 }}>
          최근 14일 하루 방문자
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120 }} role="img" aria-label={s.daily.map((d) => `${d.day} ${d.users}명`).join(", ")}>
          {s.daily.map((d) => (
            <div key={d.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", justifyContent: "flex-end" }}>
              <span style={{ fontSize: 11 }}>{d.users || ""}</span>
              <div style={{ width: "100%", height: `${(d.users / max) * 80}%`, minHeight: d.users ? 4 : 1, background: "var(--heart)", border: d.users ? "2px solid var(--ink)" : "none", borderRadius: 4 }} />
              <span style={{ fontSize: 10, color: "var(--ink-soft)" }}>{d.day.slice(5).replace("-", "/")}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="small" style={{ margin: 0 }}>
        한국 시간 기준이에요. 같은 사람이 하루에 여러 번 들어와도 한 번으로 세요.
      </p>
    </div>
  );
}

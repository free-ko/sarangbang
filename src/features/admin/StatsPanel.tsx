"use client";

import { useEffect, useState } from "react";
import { callRpc } from "@/shared/supabase";

interface IDailyVisit {
  day: string;
  users: number;
}

interface IAdminStats {
  dau: number;
  wau: number;
  mau: number;
  total_users: number;
  new_today: number;
  letters_today: number;
  replies_today: number;
  wishes_total: number;
  daily: IDailyVisit[];
}

const MONTH_DAY_START_INDEX = 5;

function toMonthDayLabel(day: string) {
  return day.slice(MONTH_DAY_START_INDEX).replace("-", "/");
}

// [정책]: 방문 통계는 숫자만 보여 주고, 누가 들어왔는지는 보여 주지 않아요.
export function StatsPanel() {
  const [stats, setStats] = useState<IAdminStats | null>(null);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(function loadStats() {
    callRpc<IAdminStats>("admin_stats")
      .then(setStats)
      .catch(() => setHasError(true));
  }, []);

  if (hasError) return <p className="small">통계를 불러오지 못했어요. 0007 SQL을 실행했는지 확인해 주세요.</p>;
  if (!stats) return <p className="small">통계를 불러오는 중이에요…</p>;
  const maxDailyUsers = Math.max(1, ...stats.daily.map((dailyVisit) => dailyVisit.users));
  const tiles: [string, number][] = [
    ["오늘 방문 (DAU)", stats.dau],
    ["최근 7일 (WAU)", stats.wau],
    ["최근 30일 (MAU)", stats.mau],
    ["전체 가입", stats.total_users],
    ["오늘 새로 가입", stats.new_today],
    ["오늘 편지", stats.letters_today],
    ["오늘 답장", stats.replies_today],
    ["트리 소원", stats.wishes_total],
  ];

  return (
    <div className="card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ fontFamily: "var(--display)", fontSize: 20 }}>방문 통계</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 10 }}>
        {tiles.map(([label, value]) => (
          <div key={label} style={{ padding: "10px 12px", border: "2px solid var(--ink)", borderRadius: 12, background: "var(--white)" }}>
            <div className="small">{label}</div>
            <div style={{ fontFamily: "var(--display)", fontSize: 26 }}>{value}</div>
          </div>
        ))}
      </div>
      <div>
        <div className="small" style={{ marginBottom: 6 }}>
          최근 14일 하루 방문자
        </div>
        <div
          style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120 }}
          role="img"
          aria-label={stats.daily.map((dailyVisit) => `${dailyVisit.day} ${dailyVisit.users}명`).join(", ")}
        >
          {stats.daily.map((dailyVisit) => (
            <div key={dailyVisit.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", justifyContent: "flex-end" }}>
              <span style={{ fontSize: 11 }}>{dailyVisit.users || ""}</span>
              <div
                style={{
                  width: "100%",
                  height: `${(dailyVisit.users / maxDailyUsers) * 80}%`,
                  minHeight: dailyVisit.users ? 4 : 1,
                  background: "var(--heart)",
                  border: dailyVisit.users ? "2px solid var(--ink)" : "none",
                  borderRadius: 4,
                }}
              />
              <span style={{ fontSize: 10, color: "var(--ink-soft)" }}>{toMonthDayLabel(dailyVisit.day)}</span>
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

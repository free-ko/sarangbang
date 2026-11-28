// 0007: 소원 트리
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const C = "00000000-0000-0000-0000-00000000000c";
const D = "00000000-0000-0000-0000-00000000000d";

export default async function wishTreeTest({ as, rpc, check }) {
  console.log("\n[소원 트리]");
  check("비로그인 거부", (await rpc(null, "get_wishes")).error?.includes("permission denied"));
  check("빈 소원 거부", (await rpc(A, "hang_wish", ["  ", "#E8607A"])).error?.includes("empty_body"));
  check("60자 초과 거부", (await rpc(A, "hang_wish", ["가".repeat(61), "#E8607A"])).error?.includes("too_long"));
  check("없는 색 거부", (await rpc(A, "hang_wish", ["소원", "#000000"])).error?.includes("bad_color"));
  const before = (await rpc(A, "get_me")).data.love;
  const h = (await rpc(A, "hang_wish", ["  모두 행복하게 해 주세요  ", "#F2B640"])).data;
  check("소원 걸면 사랑 +1", h?.love_gained === 1 && h.love_total === before + 1 && !!h.wish_id, h);
  await rpc(A, "hang_wish", ["두 번째", "#E8607A"]);
  await rpc(A, "hang_wish", ["세 번째", "#E8607A"]);
  check("하루 3개 넘으면 거부", (await rpc(A, "hang_wish", ["네 번째", "#E8607A"])).error?.includes("daily_limit"));
  const list = (await rpc(B, "get_wishes")).data;
  check("모두가 볼 수 있음", list.total === 3 && list.wishes.some((w) => w.body === "모두 행복하게 해 주세요"), list);
  check("글쓴이 id 없음, 쓴 순간 닉네임만", !JSON.stringify(list).includes(A) && list.wishes.every((w) => w.author_nickname === "다정한 수달" && w.is_mine === false));
  check("내 소원 표시", (await rpc(A, "get_wishes")).data.wishes.every((w) => w.is_mine === true));
  check("자기 소원 신고 거부", (await rpc(A, "report_wish", [h.wish_id])).error?.includes("own_wish"));
  for (const u of [B, C, D]) await rpc(u, "report_wish", [h.wish_id]);
  check("신고 3건이면 숨김", (await rpc(B, "get_wishes")).data.total === 2);
  const w2 = (await rpc(B, "get_wishes")).data.wishes[0].id; // 숨김 뒤 남은 소원 중 하나
  check("운영자 아니면 삭제 거부", (await rpc(B, "admin_delete_wish", [w2])).error?.includes("not_admin"));
  await rpc(D, "admin_delete_wish", [w2]);
  check("운영자 삭제", (await rpc(B, "get_wishes")).data.total === 1);
  console.log("\n[운영자 통계]");
  check("운영자 아니면 통계 거부", (await rpc(B, "admin_stats")).error?.includes("not_admin"));
  const st = (await rpc(D, "admin_stats")).data;
  check("DAU · MAU · 14일", st && st.dau >= 1 && st.mau >= st.dau && st.daily.length === 14 && st.total_users >= 4 && st.daily[13].users === st.dau, st);
  check("통계에 사용자 id 없음", !JSON.stringify(st).includes(A));
  check("wishes 직접 조회 거부", (await as(A, "select * from public.wishes")).error?.includes("permission denied"));
}

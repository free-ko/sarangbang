// 0008: 채팅 기록 (24시간 보관)
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const D = "00000000-0000-0000-0000-00000000000d";
const SID = { [A]: "sid-aaaaaaaa", [B]: "sid-bbbbbbbb" };

export default async function chatHistoryTest({ as, rpc, check, raw }) {
  console.log("\n[채팅 기록]");
  check("비로그인 거부", (await rpc(null, "get_chat", ["village"])).error?.includes("permission denied"));
  check("없는 장면 거부", (await rpc(A, "post_chat", ["moon", "안녕", SID[A]])).error?.includes("bad_scene"));
  check("빈 채팅 거부", (await rpc(A, "post_chat", ["village", "  ", SID[A]])).error?.includes("empty_body"));
  check("40자 초과 거부", (await rpc(A, "post_chat", ["village", "가".repeat(41), SID[A]])).error?.includes("too_long"));
  await rpc(A, "post_chat", ["village", " 안녕하세요 ", SID[A]]);
  await rpc(B, "post_chat", ["village", "반가워요", SID[B]]);
  await rpc(B, "post_chat", ["cafe", "카페 왔어요", SID[B]]);
  const v = (await rpc(B, "get_chat", ["village"])).data;
  check("장면별 최근 채팅, 오래된 것부터", v.length === 2 && v[0].body === "안녕하세요" && v[1].is_mine === true, v);
  check("글쓴이 id · 시각 없음", !JSON.stringify(v).includes(A) && !("created_at" in v[0]));
  for (let i = 0; i < 4; i++) await rpc(A, "post_chat", ["village", `연속 ${i}`, SID[A]]);
  check("10초에 5줄 넘으면 거부", (await rpc(A, "post_chat", ["village", "도배", SID[A]])).error?.includes("too_fast"));
  await raw("update public.chat_messages set created_at = now() - interval '25 hours' where body = '안녕하세요'");
  check("24시간 지난 채팅은 안 보임", !(await rpc(B, "get_chat", ["village"])).data.some((m) => m.body === "안녕하세요"));
  await rpc(B, "post_chat", ["tree", "트리 예뻐요", SID[B]]);
  check("24시간 지난 채팅은 쓸 때 지워짐", (await raw("select count(*)::int as n from public.chat_messages where body = '안녕하세요'")).rows[0].n === 0);
  check("운영자 아니면 목록 거부", (await rpc(B, "admin_list_chat", [50])).error?.includes("not_admin"));
  const list = (await rpc(D, "admin_list_chat", [50])).data;
  check("운영자 목록에 글쓴이 id 없음", list.length > 0 && !JSON.stringify(list).includes(B));
  await rpc(D, "admin_delete_chat", [list.find((m) => m.body === "반가워요").id]);
  check("운영자가 지운 채팅은 안 보임", !(await rpc(A, "get_chat", ["village"])).data.some((m) => m.body === "반가워요"));
  check("chat_messages 직접 조회 거부", (await as(A, "select * from public.chat_messages")).error?.includes("permission denied"));
}

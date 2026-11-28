// 0009: 사칭 막기(서버 방송) · 안 보기 · 신고 · 출석 · ping
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const C = "00000000-0000-0000-0000-00000000000c";
const D = "00000000-0000-0000-0000-00000000000d";
const SA = "sid-aaaaaaaa";
const SB = "sid-bbbbbbbb";
const SC = "sid-cccccccc";

const lastSent = async (raw) => (await raw("select payload, event, topic, private from realtime.sent order by at desc, ctid desc limit 1")).rows[0];

export default async function trustTest({ as, rpc, check, raw }) {
  console.log("\n[사칭 막기: 서버가 이름을 붙여 방송]");
  check("남의 sid로 채팅 거부", (await rpc(A, "post_chat", ["village", "나 B야", SB])).error?.includes("bad_sid"));
  await raw("delete from public.chat_messages where author_id = $1", [A]);
  await rpc(A, "post_chat", ["cafe", "커피 맛있다", SA]);
  const s1 = await lastSent(raw);
  check("채팅은 srv:<장면>으로, 서버가 닉네임을 붙여요", s1.topic === "srv:cafe" && s1.event === "chat" && s1.private === true && s1.payload.nickname === "다정한 수달" && s1.payload.sid === SA, s1);
  check("방송에 사용자 id 없음", !JSON.stringify(s1).includes(A));
  check("남의 sid로 고백 거부", (await rpc(A, "send_confess", ["village", SB, SC, "좋아해요"])).error?.includes("bad_sid"));
  check("자기에게 고백 거부", (await rpc(A, "send_confess", ["village", SA, SA, "좋아해요"])).error?.includes("self"));
  const c1 = await rpc(A, "send_confess", ["village", SA, SB, "  자꾸 눈이 가요 "]);
  const s2 = await lastSent(raw);
  check("고백 방송", c1.data?.ok && s2.event === "confess" && s2.payload.line === "자꾸 눈이 가요" && s2.payload.from_nick === "다정한 수달" && s2.payload.to_nick === "설레는 펭귄", s2);
  check("같은 사람에게 30초 안에 다시 고백 거부", (await rpc(A, "send_confess", ["village", SA, SB, "또"])).error?.includes("too_soon"));
  check("다른 사람에게는 고백 가능", !!(await rpc(A, "send_confess", ["village", SA, SC, "안녕"])).data?.ok);
  check("정해진 대답만", (await rpc(B, "reply_confess", ["village", SB, SA, "싫어"])).error?.includes("bad_reply"));
  await rpc(B, "reply_confess", ["village", SB, SA, "두근두근"]);
  const s3 = await lastSent(raw);
  check("대답 방송", s3.event === "confess_reply" && s3.payload.reply === "두근두근" && s3.payload.from_nick === "설레는 펭귄", s3);
  check("confess_log에 문구 저장 안 함", (await raw("select count(*)::int as n from information_schema.columns where table_name = 'confess_log' and column_name = 'line'")).rows[0].n === 0);

  console.log("\n[안 보기 · 신고]");
  check("자기 안 보기 거부", (await rpc(A, "mute_sid", [SA])).error?.includes("self"));
  check("안 보기", (await rpc(A, "mute_sid", [SB])).data?.count === 1);
  const m = (await rpc(A, "muted_sids", [[SB, SC, "sid-zzzzzzzz"]])).data;
  check("안 보기 한 sid만 돌려줘요", JSON.stringify(m.sids) === JSON.stringify([SB]) && m.count === 1, m);
  await rpc(B, "post_chat", ["village", "B의 채팅", SB]);
  check("안 보기 한 사람 채팅은 기록에서 빠져요", !(await rpc(A, "get_chat", ["village"])).data.some((x) => x.body === "B의 채팅"));
  check("다른 사람에게는 보여요", (await rpc(C, "get_chat", ["village"])).data.some((x) => x.body === "B의 채팅"));
  check("모두 다시 보기", (await rpc(A, "unmute_all")).data?.count === 0 && (await rpc(A, "get_chat", ["village"])).data.some((x) => x.body === "B의 채팅"));
  check("신고 사유 100자 초과 거부", (await rpc(C, "report_sid", [SB, "가".repeat(101)])).error?.includes("too_long"));
  await rpc(C, "report_sid", [SB, "불쾌한 말을 해요"]);
  await rpc(C, "report_sid", [SB, "또 신고"]);
  check("신고하면 안 보기도 돼요", (await rpc(C, "muted_sids", [[SB]])).data.sids.length === 1);
  check("운영자 아니면 신고 목록 거부", (await rpc(B, "admin_user_reports", [10])).error?.includes("not_admin"));
  const reps = (await rpc(D, "admin_user_reports", [10])).data;
  check("같은 사람 하루 한 번 · 닉네임만", reps.length === 1 && reps[0].nickname === "설레는 펭귄" && reps[0].total === 1 && !JSON.stringify(reps).includes(B), reps);

  console.log("\n[출석 · ping]");
  await raw("insert into public.visits (user_id, day) values ($1, public.kst_today() - 1), ($1, public.kst_today() - 2) on conflict do nothing", [C]);
  check("연속 출석 일수", (await rpc(C, "get_me")).data.streak === 3);
  check("비로그인도 ping 가능", ((await rpc(null, "ping")).data ?? "").startsWith("ok:"));
  check("도우미 srv_send 직접 호출 거부", (await rpc(A, "srv_send", ["village", "chat", "{}"])).error?.includes("permission denied"));
  check("user_mutes 직접 조회 거부", (await as(A, "select * from public.user_mutes")).error?.includes("permission denied"));
}

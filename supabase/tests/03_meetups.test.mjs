// T16~T24 마이그레이션(0004) 동작 확인: 세션 · 카페 약속 · 영화관 · 같이 나가기
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const C = "00000000-0000-0000-0000-00000000000c";
const D = "00000000-0000-0000-0000-00000000000d";
const SA = "sid-aaaaaaaa";
const SB = "sid-bbbbbbbb";
const SC = "sid-cccccccc";
const SD = "sid-dddddddd";

const love = async (rpc, u) => (await rpc(u, "get_me")).data.love;

export default async function meetupsTest({ as, rpc, check, raw }) {
  console.log("\n[세션]");
  check("비로그인 register_session 거부", (await rpc(null, "register_session", [SA])).error?.includes("permission denied"));
  check("이상한 sid 거부", (await rpc(A, "register_session", ["x"])).error?.includes("bad_sid"));
  for (const [u, s] of [[A, SA], [B, SB], [C, SC], [D, SD]]) await rpc(u, "register_session", [s]);
  check("남의 sid 가로채기 거부", (await rpc(B, "register_session", [SA])).error?.includes("bad_sid"));
  check("sessions 직접 조회 거부", (await as(A, "select * from public.sessions")).error?.includes("permission denied"));
  check("도우미 sid_user 직접 호출 거부", (await rpc(A, "sid_user", [SB])).error?.includes("permission denied"));

  console.log("\n[카페 약속]");
  check("자기에게 신청 거부", (await rpc(A, "request_promise", [SA, "window"])).error?.includes("self"));
  check("없는 sid 거부", (await rpc(A, "request_promise", ["sid-zzzzzzzz", "window"])).error?.includes("not_found"));
  check("없는 자리 거부", (await rpc(A, "request_promise", [SB, "roof"])).error?.includes("bad_spot"));
  const p1 = (await rpc(A, "request_promise", [SB, "window"])).data?.promise_id;
  check("약속 신청", !!p1);
  check("진행 중이면 또 신청 거부", (await rpc(C, "request_promise", [SB, "sofa"])).error?.includes("already_promised"));
  check("신청한 사람은 대답 못 함", (await rpc(A, "answer_promise", [p1, true])).error?.includes("not_found"));
  check("남은 약속 상태 조회 거부", (await rpc(C, "get_promise", [p1])).error?.includes("not_found"));
  const ans = (await rpc(B, "answer_promise", [p1, true])).data;
  check("수락하면 2분 뒤 마감", ans?.status === "accepted" && ans.deadline - ans.server_now > 119000, ans);
  check("응답에 사용자 id 없음", !JSON.stringify(ans).includes(A) && !JSON.stringify(ans).includes(B));
  check("만나기 전 finish 거부", (await rpc(A, "finish_promise", [p1, false])).error?.includes("not_met"));
  check("둘 다 오기 전엔 만남 거부", (await rpc(A, "meet_promise", [p1])).error?.includes("not_arrived"));
  await rpc(A, "arrive_promise", [p1, true]);
  check("한 명만 오면 만남 거부", (await rpc(A, "meet_promise", [p1])).error?.includes("not_arrived"));
  await rpc(B, "arrive_promise", [p1, true]);
  check("만남", (await rpc(A, "meet_promise", [p1])).data?.status === "met");
  const la = await love(rpc, A);
  const lb = await love(rpc, B);
  const fa = (await rpc(A, "finish_promise", [p1, false])).data;
  check("먼저 일어난 사람 +3 표시", fa?.love_gained === 3, fa);
  check("상대도 +3 받음", (await love(rpc, B)) === lb + 3 && (await love(rpc, A)) === la + 3);
  const fb = (await rpc(B, "finish_promise", [p1, true])).data;
  check("나중에 일어난 사람도 +3 표시, 사랑은 한 번만", fb?.love_gained === 3 && (await love(rpc, B)) === lb + 3, fb);
  check("세 번 불러도 더 안 줌", (await rpc(B, "finish_promise", [p1, false])).data?.love_gained === 0);
  check("차단하면 그날 신청 거부", (await rpc(A, "request_promise", [SB, "sofa"])).error?.includes("blocked"));
  check("반대 방향은 괜찮음", !!(await rpc(B, "request_promise", [SA, "sofa"])).data?.promise_id);

  // 바람맞음: C → D 수락 뒤 시간이 지남
  const p2 = (await rpc(C, "request_promise", [SD, "corner"])).data.promise_id;
  await rpc(D, "answer_promise", [p2, true]);
  await rpc(C, "arrive_promise", [p2, true]); // C만 자리에서 기다려요
  check("마감 전 식은 커피 거부", (await rpc(C, "console_love", [p2])).error?.includes("not_expired"));
  await raw("update public.cafe_promises set deadline = now() - interval '10 seconds' where id = $1", [p2]);
  check("마감 뒤 만나기 거부", (await rpc(C, "meet_promise", [p2])).error?.includes("expired"));
  check("expire_promise", (await rpc(D, "expire_promise", [p2])).data?.status === "expired");
  check("식은 커피 +1", (await rpc(C, "console_love", [p2])).data?.love_gained === 1);
  check("식은 커피는 한 번만", (await rpc(C, "console_love", [p2])).data?.love_gained === 0);
  check("안 온 사람은 식은 커피 없음", (await rpc(D, "console_love", [p2])).data?.love_gained === 0);

  // 대답 시간 초과
  const p3 = (await rpc(C, "request_promise", [SD, "window"])).data.promise_id;
  await raw("update public.cafe_promises set answer_deadline = now() - interval '1 second' where id = $1", [p3]);
  check("30초 지나면 expired로 저장", (await rpc(D, "answer_promise", [p3, true])).data?.status === "expired");
  check("두 번째 대답은 거부", (await rpc(D, "answer_promise", [p3, true])).error?.includes("expired"));
  check("get_promise도 expired", (await rpc(C, "get_promise", [p3])).data?.status === "expired");

  console.log("\n[영화관]");
  const c0 = (await rpc(A, "get_cinema")).data;
  check("처음엔 영상 없음", c0.video_id === null && typeof c0.server_now === "number", c0);
  check("영상 없이 일시정지 거부", (await rpc(A, "set_cinema", ["pause", null])).error?.includes("no_video"));
  check("이상한 영상 id 거부", (await rpc(A, "set_cinema", ["play_new", "abc"])).error?.includes("bad_video"));
  const c1 = (await rpc(A, "set_cinema", ["play_new", "dQw4w9WgXcQ"])).data;
  check("상영 시작", c1.video_id === "dQw4w9WgXcQ" && c1.paused_at === null, c1);
  check("응답에 올린 사람 없음", !JSON.stringify(c1).includes(A) && !("updated_by" in c1));
  check("10초 안에 영상 바꾸기 거부", (await rpc(B, "set_cinema", ["play_new", "aaaaaaaaaaa"])).error?.includes("too_soon"));
  const c2 = (await rpc(B, "set_cinema", ["pause", null])).data;
  check("누구나 일시정지", c2.paused_at !== null);
  await raw("update public.cinema_state set started_at = started_at - interval '30 seconds', paused_at = paused_at - interval '20 seconds'");
  const c3 = (await rpc(C, "set_cinema", ["resume", null])).data;
  check("다시 재생하면 멈췄던 위치부터", c3.paused_at === null && Math.abs(c3.server_now - c3.started_at - 10000) < 1500, c3);
  check("운영자 아니면 상영 멈추기 거부", (await rpc(B, "admin_stop_cinema")).error?.includes("not_admin"));
  await raw("update public.profiles set is_admin = true where id = $1", [D]);
  check("운영자는 상영 멈추기", (await rpc(D, "admin_stop_cinema")).data?.video_id === null);
  check("cinema_state 직접 조회 거부", (await as(A, "select * from public.cinema_state")).error?.includes("permission denied"));

  console.log("\n[같이 나가기]");
  check("없는 종류 거부", (await rpc(A, "request_outing", [SC, "swim"])).error?.includes("bad_kind"));
  const o1 = (await rpc(A, "request_outing", [SC, "walk"])).data?.outing_id;
  check("산책 신청", !!o1);
  check("진행 중이면 또 신청 거부", (await rpc(D, "request_outing", [SC, "movie"])).error?.includes("already_out"));
  await rpc(C, "answer_outing", [o1, false]);
  check("같은 사람에게 30초 안에 다시 신청 거부", (await rpc(A, "request_outing", [SC, "walk"])).error?.includes("too_soon"));
  await raw("update public.outings set created_at = now() - interval '31 seconds' where id = $1", [o1]);
  const o2 = (await rpc(A, "request_outing", [SC, "walk"])).data.outing_id;
  const a2 = (await rpc(C, "answer_outing", [o2, true])).data;
  check("산책 수락하면 1분", a2.status === "accepted" && Math.abs(a2.ends_at - a2.server_now - 60000) < 1500, a2);
  const lc = await love(rpc, C);
  const early = (await rpc(C, "finish_outing", [o2])).data;
  check("1분 전에 끝내면 사랑 없음", early.love_gained === 0 && (await love(rpc, C)) === lc, early);

  await raw("update public.outings set created_at = now() - interval '31 seconds' where id = $1", [o2]);
  const o3 = (await rpc(A, "request_outing", [SC, "walk"])).data.outing_id;
  await rpc(C, "answer_outing", [o3, true]);
  check("산책 중 영화로 바꾸기", (await rpc(A, "outing_to_movie", [o3])).data?.kind === "movie");
  const la2 = await love(rpc, A);
  const f1 = (await rpc(A, "finish_outing", [o3])).data;
  check("영화 다 보면 +5", f1.love_gained === 5 && (await love(rpc, A)) === la2 + 5, f1);
  const f2 = (await rpc(C, "finish_outing", [o3])).data;
  check("상대도 +5 표시, 한 번만", f2.love_gained === 5 && (await love(rpc, C)) === lc + 5, f2);
  check("다시 불러도 0", (await rpc(C, "finish_outing", [o3])).data.love_gained === 0);
  check("outings 직접 조회 거부", (await as(A, "select * from public.outings")).error?.includes("permission denied"));
}

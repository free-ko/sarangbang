// 0006: 카페에서 같이 음악 듣기
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";

export default async function cafeMusicTest({ as, rpc, check, raw }) {
  console.log("\n[카페 음악]");
  check("비로그인 거부", (await rpc(null, "get_music")).error?.includes("permission denied"));
  check("처음엔 곡 없음", (await rpc(A, "get_music")).data?.video_id === null);
  check("곡 없이 일시정지 거부", (await rpc(A, "set_music", ["pause", null, null, null])).error?.includes("no_video"));
  check("이상한 영상 거부", (await rpc(A, "set_music", ["play_new", "x", null, null])).error?.includes("bad_video"));
  const m1 = (await rpc(A, "set_music", ["play_new", "tXV7dfvSefo", "  벚꽃 엔딩 · 버스커 버스커 ", null])).data;
  check("곡 틀기 · 제목 다듬기", m1.video_id === "tXV7dfvSefo" && m1.title === "벚꽃 엔딩 · 버스커 버스커", m1);
  check("응답에 올린 사람 없음", !JSON.stringify(m1).includes(A));
  check("10초 안에 곡 바꾸기 거부", (await rpc(B, "set_music", ["play_new", "qYYJqWsBb1U", null, null])).error?.includes("too_soon"));
  const m2 = (await rpc(B, "set_music", ["seek", null, null, 45])).data;
  check("누구나 위치 옮기기", Math.abs(m2.server_now - m2.started_at - 45000) < 1500, m2);
  check("누구나 일시정지", (await rpc(B, "set_music", ["pause", null, null, null])).data?.paused_at !== null);
  check("cafe_music 직접 조회 거부", (await as(A, "select * from public.cafe_music")).error?.includes("permission denied"));
  await raw("select 1");
}

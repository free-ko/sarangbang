// 0005: 영화관 재생 위치 옮기기
const A = "00000000-0000-0000-0000-00000000000a";

export default async function cinemaSeekTest({ rpc, check, raw }) {
  console.log("\n[영화관 재생 위치]");
  await raw("update public.cinema_state set video_id = null, started_at = null, paused_at = null, changed_at = null");
  check("영상 없으면 거부", (await rpc(A, "seek_cinema", [30])).error?.includes("no_video"));
  check("비로그인 거부", (await rpc(null, "seek_cinema", [30])).error?.includes("permission denied"));
  await rpc(A, "set_cinema", ["play_new", "dQw4w9WgXcQ"]);
  const s1 = (await rpc(A, "seek_cinema", [90])).data;
  check("재생 중 90초로", Math.abs(s1.server_now - s1.started_at - 90000) < 1500, s1);
  await rpc(A, "set_cinema", ["pause", null]);
  const s2 = (await rpc(A, "seek_cinema", [30])).data;
  check("일시정지 중 30초로, 멈춘 채로", s2.paused_at !== null && Math.abs(s2.paused_at - s2.started_at - 30000) < 5, s2);
  const s3 = (await rpc(A, "seek_cinema", [-20])).data;
  check("0초보다 앞으로는 못 감", Math.abs(s3.paused_at - s3.started_at) < 5, s3);
}

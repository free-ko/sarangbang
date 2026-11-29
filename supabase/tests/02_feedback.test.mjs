// T18 의견 게시판 마이그레이션 동작 확인. 01_letters.test.mjs 다음에 실행돼서 A·B·C·D 사용자를 그대로 써요 (D는 운영자).
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const C = "00000000-0000-0000-0000-00000000000c";
const D = "00000000-0000-0000-0000-00000000000d";
const E = "00000000-0000-0000-0000-00000000000e";
const F = "00000000-0000-0000-0000-00000000000f";
const G = "00000000-0000-0000-0000-000000000010";

export default async function feedbackTest({ rpc, check, addUser }) {
  for (const [id, mail, n] of [[E, "e@x", "느긋한 곰"], [F, "f@x", "씩씩한 토끼"], [G, "g@x", "말랑한 햄스터"]]) {
    await addUser(id, mail);
    await rpc(id, "ensure_profile", [n, "#7DBB6A"]);
  }

  console.log("\n[의견 글]");
  check("빈 제목 거부", (await rpc(A, "create_feedback", ["건의", " ", "내용"])).error?.includes("empty_title"));
  check("빈 본문 거부", (await rpc(A, "create_feedback", ["건의", "제목", " "])).error?.includes("empty_body"));
  check("41자 제목 거부", (await rpc(A, "create_feedback", ["건의", "가".repeat(41), "내용"])).error?.includes("too_long"));
  const { post_id: P } = (await rpc(A, "create_feedback", ["아이디어", "노래방 만들어 주세요", "첫 줄\n둘째 줄"])).data;
  check("글 만들기", !!P);
  const loveBefore = (await rpc(A, "get_me")).data.love;

  const list = (await rpc(B, "get_feedback", ["all", 20, 0])).data;
  check("목록에 글쓴이 id 없음", list.length === 1 && !JSON.stringify(list).includes(A), list);
  check("처음 상태는 접수", list[0].status === "접수");

  console.log("\n[댓글 익명 번호]");
  await rpc(B, "comment_feedback", [P, "좋아요"]);
  await rpc(C, "comment_feedback", [P, "저도요"]);
  await rpc(B, "comment_feedback", [P, "한 번 더"]);
  await rpc(A, "comment_feedback", [P, "고마워요"]);
  const post = (await rpc(E, "get_feedback_post", [P])).data;
  const labels = post.comments.map((c) => c.author_label);
  check("익명1 · 익명2 · 같은 사람은 같은 번호 · 글쓴이", JSON.stringify(labels) === JSON.stringify(["익명1", "익명2", "익명1", "글쓴이"]), labels);
  check("댓글에 작성자 id 없음", !JSON.stringify(post).includes(B) && !JSON.stringify(post).includes(C));
  check("의견 활동에는 사랑을 주지 않음", (await rpc(A, "get_me")).data.love === loveBefore);

  console.log("\n[공감 · HOT]");
  check("자기 글 공감 거부", (await rpc(A, "like_feedback", [P])).error?.includes("own_post"));
  await rpc(B, "like_feedback", [P]);
  const again = (await rpc(B, "like_feedback", [P])).data;
  check("공감은 한 번만", again.likes === 1, again);
  for (const u of [C, E, F]) await rpc(u, "like_feedback", [P]);
  check("공감 4개면 HOT 아님", (await rpc(B, "get_feedback", ["hot", 20, 0])).data.length === 0);
  const hot = (await rpc(G, "like_feedback", [P])).data;
  check("공감 5개면 HOT", hot.is_hot === true && (await rpc(B, "get_feedback", ["hot", 20, 0])).data.length === 1, hot);
  check("종류 탭", (await rpc(B, "get_feedback", ["아이디어", 20, 0])).data.length === 1 && (await rpc(B, "get_feedback", ["건의", 20, 0])).data.length === 0);

  console.log("\n[운영자]");
  check("운영자 아니면 상태 변경 거부", (await rpc(A, "admin_set_feedback_status", [P, "검토 중"])).error?.includes("not_admin"));
  check("없는 상태 거부", (await rpc(D, "admin_set_feedback_status", [P, "완료"])).error?.includes("bad_status"));
  await rpc(D, "admin_set_feedback_status", [P, "반영 예정"]);
  await rpc(D, "comment_feedback", [P, "검토해 볼게요"]);
  const after = (await rpc(B, "get_feedback_post", [P])).data;
  check("상태가 목록·글에 바로 보임", after.status === "반영 예정" && (await rpc(B, "get_feedback", ["all", 20, 0])).data[0].status === "반영 예정");
  const adminC = after.comments.at(-1);
  check("운영자 댓글 표시", adminC.author_label === "운영자" && adminC.is_admin === true, adminC);

  console.log("\n[숨기기 · 신고 · 삭제]");
  await rpc(B, "hide_feedback", [P]);
  check("숨긴 글은 내 목록에서 빠짐", (await rpc(B, "get_feedback", ["all", 20, 0])).data.length === 0);
  await rpc(B, "unhide_feedback_all");
  check("숨긴 글 다시 보기", (await rpc(B, "get_feedback", ["all", 20, 0])).data.length === 1);
  for (const u of [B, C, E]) await rpc(u, "report_feedback", [P]);
  check("신고 3건이면 모두에게서 숨김", (await rpc(F, "get_feedback", ["all", 20, 0])).data.length === 0);
  const { post_id: P2 } = (await rpc(F, "create_feedback", ["칭찬", "좋아요", "사랑방 좋아요"])).data;
  await rpc(D, "admin_delete_feedback", [P2]);
  check("운영자가 지운 글은 사라짐", (await rpc(G, "get_feedback", ["all", 20, 0])).data.length === 0);
  for (let i = 0; i < 9; i++) await rpc(F, "create_feedback", ["건의", `제목 ${i}`, "내용"]);
  check("하루 의견 10개 넘으면 거부", (await rpc(F, "create_feedback", ["건의", "11번째", "내용"])).error?.includes("daily_limit"));
}

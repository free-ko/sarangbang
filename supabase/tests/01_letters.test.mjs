// T2 · T5 마이그레이션 동작 확인. `pnpm test:db`가 PGlite(WASM Postgres)에 마이그레이션을 적용한 뒤 실행해요.
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const C = "00000000-0000-0000-0000-00000000000c";
const D = "00000000-0000-0000-0000-00000000000d";

export default async function lettersTest({ as, rpc, check, addUser, raw }) {
  for (const [id, mail] of [[A, "a@x"], [B, "b@x"], [C, "c@x"], [D, "d@x"]]) await addUser(id, mail);

  console.log("\n[프로필]");
  check("비로그인 get_me 거부", (await rpc(null, "get_me")).error?.includes("permission denied"));
  check("프로필 없으면 get_me null", (await rpc(A, "get_me")).data === null);
  check("실명 닉네임 거부", (await rpc(A, "ensure_profile", ["홍길동", "#E8607A"])).error?.includes("invalid_nickname"));
  check("없는 색 거부", (await rpc(A, "ensure_profile", ["다정한 수달", "#000000"])).error?.includes("invalid_color"));
  for (const [u, n] of [[A, "다정한 수달"], [B, "설레는 펭귄"], [C, "용감한 여우"], [D, "포근한 곰"]]) {
    await rpc(u, "ensure_profile", [n, "#6C8FD9"]);
  }
  const me = (await rpc(A, "get_me")).data;
  check("get_me에 사용자 id·이메일 없음", me && !("id" in me) && !JSON.stringify(me).includes("a@x"), me);
  check("시작 사랑 0 + 오늘 출석 1, Lv.1", me.love === 1 && me.level === 1 && me.attendance?.gained === 1 && me.streak === 1, me);
  check("출석 보상은 하루 한 번", (await rpc(A, "get_me")).data.attendance === null);

  console.log("\n[직접 접근 차단]");
  check("profiles 직접 조회 거부", (await as(B, "select * from public.profiles")).error?.includes("permission denied"));
  check("letters 직접 조회 거부", (await as(B, "select * from public.letters")).error?.includes("permission denied"));
  check("도우미 add_love 직접 호출 거부", (await rpc(B, "add_love", [B, 100, "quest", null])).error?.includes("permission denied"));

  console.log("\n[편지]");
  check("빈 편지 거부", (await rpc(A, "send_letter", ["썸", "   "])).error?.includes("empty_body"));
  check("500자 초과 거부", (await rpc(A, "send_letter", ["썸", "가".repeat(501)])).error?.includes("too_long"));
  const sent = (await rpc(A, "send_letter", ["썸", "  고민이 있어요  "])).data;
  check("편지 +3 + 퀘스트 send +2", sent.love_gained === 5 && sent.quest_done === "send" && sent.letter_id, sent);
  const sent2 = (await rpc(A, "send_letter", ["이별", "두 번째 고민"])).data;
  check("두 번째 편지는 +3만 (퀘스트는 하루 한 번)", sent2.love_gained === 3 && sent2.quest_done === null, sent2);

  const bottle = (await rpc(B, "get_random_letter", [null])).data;
  check("유리병: 남의 편지가 나옴", bottle && !bottle.is_mine, bottle);
  check("유리병: 글쓴이 id 없음", !JSON.stringify(bottle).includes(A) && !("author_id" in bottle), bottle);
  check("앞뒤 공백 제거", [sent.letter_id, sent2.letter_id].includes(bottle.id));
  check("내 편지는 유리병에 안 나옴", (await rpc(A, "get_random_letter", [null])).data === null);

  console.log("\n[답장 · 공감]");
  const L = sent.letter_id;
  check("자기 편지 답장 거부", (await rpc(A, "send_reply", [L, "셀프"])).error?.includes("own_letter"));
  check("200자 초과 답장 거부", (await rpc(B, "send_reply", [L, "가".repeat(201)])).error?.includes("too_long"));
  const r1 = (await rpc(B, "send_reply", [L, "힘내요"])).data;
  check("답장 +5", r1.love_gained === 5 && r1.reply_id, r1);
  const r2 = (await rpc(B, "send_reply", [L, "응원해요"])).data;
  check("두 번째 답장 +5 +퀘스트 reply 3", r2.love_gained === 8 && r2.quest_done === "reply", r2);

  check("자기 편지 공감 거부", (await rpc(A, "like_letter", [L])).error?.includes("own_letter"));
  const k1 = (await rpc(C, "like_letter", [L])).data;
  const k2 = (await rpc(C, "like_letter", [L])).data;
  check("공감 두 번 눌러도 한 번만", k1.hearts === 1 && k2.hearts === 1 && k2.love_gained === 0, [k1, k2]);

  const meA = (await rpc(A, "get_me")).data;
  check("글쓴이 사랑: 출석1+5+3+공감1 = 10", meA.love === 10, meA);
  check("새 답장 2개", meA.unread_count === 2, meA);
  check("가장 최근 답장 닉네임", meA.latest_reply_from === "설레는 펭귄", meA);
  check("오늘 퀘스트 send 1", meA.quests.send === 1, meA.quests);

  const mine = (await rpc(A, "get_my_letters")).data;
  check("내 편지함: 2통, 답장 2개", mine.length === 2 && mine.find((l) => l.id === L).replies.length === 2, mine);
  check("내 편지함 응답에 답장 쓴 사람 id 없음", !JSON.stringify(mine).includes(B));
  check("편지함 연 뒤 새 답장 0", (await rpc(A, "get_me")).data.unread_count === 0);

  console.log("\n[게시판]");
  const feedNeed = (await rpc(B, "get_feed", [null, "need", 30, 0])).data;
  check("need 정렬: 답장 적은 편지 먼저", feedNeed[0].id === sent2.letter_id, feedNeed.map((l) => [l.id, l.reply_count]));
  const feedHearts = (await rpc(B, "get_feed", [null, "hearts", 30, 0])).data;
  check("hearts 정렬: 공감 많은 편지 먼저", feedHearts[0].id === L);
  check("분류 필터", (await rpc(B, "get_feed", ["이별", "new", 30, 0])).data.length === 1);

  console.log("\n[숨기기 · 신고]");
  await rpc(B, "hide_letter", [sent2.letter_id]);
  check("숨긴 글은 내 게시판에서 빠짐", (await rpc(B, "get_feed", [null, "new", 30, 0])).data.length === 1);
  check("다른 사람에겐 그대로", (await rpc(C, "get_feed", [null, "new", 30, 0])).data.length === 2);
  await rpc(B, "unhide_all");
  check("숨긴 글 다시 보기", (await rpc(B, "get_feed", [null, "new", 30, 0])).data.length === 2);

  await rpc(B, "report_letter", [L]);
  await rpc(B, "report_letter", [L]);
  await rpc(C, "report_letter", [L]);
  check("신고 2건(같은 사람 중복 제외)이면 D에겐 보임", (await rpc(D, "get_feed", [null, "new", 30, 0])).data.some((l) => l.id === L));
  await rpc(D, "report_letter", [L]);
  check("신고 3건이면 모두에게서 숨김", !(await rpc(A, "get_feed", [null, "new", 30, 0])).data.some((l) => l.id === L));

  console.log("\n[운영자]");
  check("운영자가 아니면 admin_list 거부", (await rpc(A, "admin_list", [50, 0])).error?.includes("not_admin"));
  await raw("update public.profiles set is_admin = true where id = $1", [D]);
  const list = (await rpc(D, "admin_list", [50, 0])).data;
  check("admin_list: 신고 많은 순, 글쓴이 id 없음", list[0].id === L && list[0].report_count === 3 && !JSON.stringify(list).includes(A), list[0]);
  await rpc(D, "admin_delete_letter", [sent2.letter_id]);
  check("지운 글은 게시판·편지함에서 사라짐",
    (await rpc(C, "get_feed", [null, "new", 30, 0])).data.length === 0 && (await rpc(A, "get_my_letters")).data.length === 1);

  console.log("\n[퀘스트 · 하루 제한]");
  const q1 = (await rpc(C, "record_quest", ["song"])).data;
  const q2 = (await rpc(C, "record_quest", ["song"])).data;
  check("노래 퀘스트 보너스는 하루 한 번", q1.love_gained === 1 && q2.love_gained === 0, [q1, q2]);
  check("다른 퀘스트 id 거부", (await rpc(C, "record_quest", ["send"])).error?.includes("bad_quest"));
  for (let i = 0; i < 10; i++) await rpc(C, "send_letter", ["기타", `편지 ${i}`]);
  check("하루 편지 10통 넘으면 거부", (await rpc(C, "send_letter", ["기타", "11번째"])).error?.includes("daily_limit"));
  const lv = (await rpc(C, "get_me")).data;
  check("사랑 30+2+1(퀘스트)+출석 1 = 34, Lv.3", lv.love === 34 && lv.level === 3, lv);
}

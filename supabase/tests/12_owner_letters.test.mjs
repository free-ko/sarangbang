// 0013: 주인장에게 편지
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const D = "00000000-0000-0000-0000-00000000000d";

export default async function ownerLettersTest({ as, rpc, check }) {
  console.log("\n[주인장에게 편지]");
  check("비로그인 편지 거부", (await rpc(null, "send_owner_letter", ["안녕하세요"])).error?.includes("permission denied"));
  check("빈 편지 거부", (await rpc(A, "send_owner_letter", ["   "])).error?.includes("empty_body"));
  check("500자 넘으면 거부", (await rpc(A, "send_owner_letter", ["가".repeat(501)])).error?.includes("too_long"));
  const sent = (await rpc(A, "send_owner_letter", ["  보드게임방에 다른 게임도 생기면 좋겠어요  "])).data;
  check("편지 보내기", !!sent?.id, sent);
  await rpc(A, "send_owner_letter", ["두 번째"]);
  await rpc(A, "send_owner_letter", ["세 번째"]);
  check("하루 3통까지", (await rpc(A, "send_owner_letter", ["네 번째"])).error?.includes("daily_limit"));
  const mine = (await rpc(A, "my_owner_letters")).data;
  check("내 편지 목록 · 앞뒤 공백 정리", mine.length === 3 && mine.some((letter) => letter.body === "보드게임방에 다른 게임도 생기면 좋겠어요"), mine);
  check("남의 편지는 안 보여요", (await rpc(B, "my_owner_letters")).data.length === 0);
  check("운영자 아니면 목록 거부", (await rpc(B, "admin_owner_letters", [50])).error?.includes("not_admin"));
  const adminList = (await rpc(D, "admin_owner_letters", [50])).data;
  check("운영자는 닉네임만 봐요", adminList.length >= 3 && !JSON.stringify(adminList).includes(A) && adminList.every((letter) => typeof letter.nickname === "string"), adminList[0]);
  check("운영자 아니면 답장 거부", (await rpc(B, "admin_reply_owner_letter", [sent.id, "답장"])).error?.includes("not_admin"));
  await rpc(D, "admin_reply_owner_letter", [sent.id, "  좋은 생각이에요! 곧 준비할게요  "]);
  const replied = (await rpc(A, "my_owner_letters")).data.find((letter) => letter.id === sent.id);
  check("답장이 보이고 새 답장 표시", replied?.reply === "좋은 생각이에요! 곧 준비할게요" && replied.is_new_reply === true, replied);
  await rpc(A, "mark_owner_replies_seen");
  check("읽으면 새 답장 표시가 꺼져요", (await rpc(A, "my_owner_letters")).data.find((letter) => letter.id === sent.id)?.is_new_reply === false);
  check("편지 표 직접 조회 거부", (await as(A, "select * from public.owner_letters")).error?.includes("permission denied"));
}

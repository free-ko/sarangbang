// 0010: 불리언 응답 키는 is_ 접두로 내려가요
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const D = "00000000-0000-0000-0000-00000000000d";
const OLD_KEYS = ["liked", "hot", "deleted", "reported"];

const hasOldKey = (value) => OLD_KEYS.some((key) => JSON.stringify(value).includes(`"${key}":`));

export default async function booleanKeysTest({ rpc, check }) {
  console.log("\n[불리언 응답 키]");
  const feed = (await rpc(B, "get_feed", [null, "new", 5, 0])).data ?? [];
  check("편지 목록 is_liked", feed.length > 0 && feed.every((letter) => typeof letter.is_liked === "boolean") && !hasOldKey(feed), feed[0]);
  const feedback = (await rpc(B, "get_feedback", ["all", 5, 0])).data ?? [];
  check("의견 목록 is_hot · is_liked", feedback.length > 0 && feedback.every((post) => typeof post.is_hot === "boolean" && typeof post.is_liked === "boolean") && !hasOldKey(feedback), feedback[0]);
  const wishes = (await rpc(A, "get_wishes")).data?.wishes ?? [];
  check("소원 목록 is_reported", wishes.length > 0 && wishes.every((wish) => typeof wish.is_reported === "boolean") && !hasOldKey(wishes), wishes[0]);
  const adminLetters = (await rpc(D, "admin_list", [5, 0])).data ?? [];
  check("운영자 편지 목록 is_deleted", adminLetters.length > 0 && adminLetters.every((letter) => typeof letter.is_deleted === "boolean") && !hasOldKey(adminLetters), adminLetters[0]);
  const adminChat = (await rpc(D, "admin_list_chat", [5])).data ?? [];
  check("운영자 채팅 목록 is_deleted", adminChat.length > 0 && adminChat.every((row) => typeof row.is_deleted === "boolean") && !hasOldKey(adminChat), adminChat[0]);
}

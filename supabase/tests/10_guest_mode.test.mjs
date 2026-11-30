// 0011: 구경 모드. 손님은 guest_* 읽기 함수만 부를 수 있어요
const USER_IDS = ["00000000-0000-0000-0000-00000000000a", "00000000-0000-0000-0000-00000000000b", "00000000-0000-0000-0000-00000000000d"];
const SID = "11111111-1111-1111-1111-111111111111";

const leaksUserId = (value) => USER_IDS.some((userId) => JSON.stringify(value).includes(userId));
const isDenied = (result) => !!result.error?.includes("permission denied");

export default async function guestModeTest({ rpc, check }) {
  console.log("\n[구경 모드]");
  const feed = await rpc(null, "guest_feed", [null, "new", 5, 0]);
  check("손님 편지 목록", Array.isArray(feed.data) && feed.data.length > 0 && !leaksUserId(feed.data), feed.error ?? feed.data?.[0]);
  check("손님 응답은 내 글·공감으로 보이지 않음", feed.data.every((letter) => letter.is_mine !== true && letter.is_liked === false));
  const letter = await rpc(null, "guest_letter", [feed.data[0].id]);
  check("손님 편지 읽기", letter.data?.id === feed.data[0].id && !leaksUserId(letter.data), letter.error);
  const wishes = await rpc(null, "guest_wishes");
  check("손님 소원 트리", wishes.data?.total >= 1 && wishes.data.today_mine === 0 && !leaksUserId(wishes.data), wishes.error);
  const chat = await rpc(null, "guest_chat", ["cafe"]);
  check("손님 채팅 기록", Array.isArray(chat.data) && chat.data.every((row) => row.is_mine === false) && !leaksUserId(chat.data), chat.error);
  check("손님 영화관 상태", !!(await rpc(null, "guest_cinema")).data);
  check("손님 카페 음악 상태", !!(await rpc(null, "guest_music")).data);
  check("손님 bad_sort 거부", (await rpc(null, "guest_feed", [null, "x", 5, 0])).error?.includes("bad_sort"));

  check("손님 get_feed 거부", isDenied(await rpc(null, "get_feed", [null, "new", 5, 0])));
  check("손님 편지 쓰기 거부", isDenied(await rpc(null, "send_letter", ["연애", "손님 편지"])));
  check("손님 공감 거부", isDenied(await rpc(null, "like_letter", [feed.data[0].id])));
  check("손님 소원 걸기 거부", isDenied(await rpc(null, "hang_wish", ["손님 소원", "#E8607A"])));
  check("손님 채팅 보내기 거부", isDenied(await rpc(null, "post_chat", ["cafe", "안녕", SID])));
  check("손님 의견 쓰기 거부", isDenied(await rpc(null, "create_feedback", ["건의", "제목", "내용"])));
}

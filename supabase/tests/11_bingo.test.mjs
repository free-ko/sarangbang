// 0012: 보드게임방 데이트 빙고
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const C = "00000000-0000-0000-0000-00000000000c";

const ORDERED = Array.from({ length: 25 }, (_, index) => index + 1);
// B는 A와 다른 배치예요: 같은 번호가 다른 칸에 놓여요.
const REVERSED = [...ORDERED].reverse();
const ITEMS = ORDERED.map((number) => `데이트 ${number}`);

export default async function bingoTest({ as, rpc, check }) {
  console.log("\n[데이트 빙고]");
  check("비로그인 방 만들기 거부", (await rpc(null, "bingo_create")).error?.includes("permission denied"));
  const created = (await rpc(A, "bingo_create")).data;
  check("방 만들기 · 6자리 초대 코드 · 기본 목록 25개", /^[A-Z2-9]{6}$/.test(created?.code ?? "") && created.items.length === 25 && created.is_host === true, created);
  const roomId = created.id;

  check("남의 방 조회 거부", (await rpc(B, "bingo_get", [roomId])).error?.includes("not_member"));
  check("없는 코드 거부", (await rpc(B, "bingo_join", ["ZZZZZZ"])).error?.includes("not_found"));
  const joined = (await rpc(B, "bingo_join", [created.code.toLowerCase()])).data;
  check("소문자 코드로도 참여", joined?.id === roomId && joined.is_host === false && joined.partner_nickname === created.my_nickname, joined);
  check("세 번째 사람은 참여 거부", (await rpc(C, "bingo_join", [created.code])).error?.includes("room_full"));
  check("내 방 목록", (await rpc(A, "bingo_my_rooms")).data.some((room) => room.id === roomId && room.partner_nickname === joined.my_nickname));

  check("24개 목록 거부", (await rpc(A, "bingo_set_items", [roomId, ITEMS.slice(1)])).error?.includes("bad_items"));
  check("빈 항목 거부", (await rpc(A, "bingo_set_items", [roomId, [" ", ...ITEMS.slice(1)]])).error?.includes("bad_items"));
  const itemsSet = (await rpc(B, "bingo_set_items", [roomId, ITEMS.map((item) => ` ${item} `)])).data;
  check("목록은 둘 다 고칠 수 있고 앞뒤 공백은 지워요", itemsSet?.items[0] === "데이트 1");

  check("숫자가 겹치는 배치 거부", (await rpc(A, "bingo_save_board", [roomId, [1, ...ORDERED.slice(0, 24)]])).error?.includes("bad_layout"));
  check("판 없이 잠금 거부", (await rpc(A, "bingo_lock_board", [roomId])).error?.includes("no_board"));
  await rpc(A, "bingo_save_board", [roomId, ORDERED]);
  await rpc(B, "bingo_save_board", [roomId, REVERSED]);
  const aLocked = (await rpc(A, "bingo_lock_board", [roomId])).data;
  check("A만 잠그면 아직 준비 중", aLocked?.status === "setup" && aLocked.is_my_locked === true && aLocked.is_partner_locked === false);
  const bBeforeLock = (await rpc(B, "bingo_get", [roomId])).data;
  check("잠그기 전에는 상대 배치를 안 보여 줘요", bBeforeLock.partner_layout === null && bBeforeLock.partner_lines === null && bBeforeLock.is_partner_locked === true, bBeforeLock);
  check("잠근 판은 고칠 수 없어요", (await rpc(A, "bingo_save_board", [roomId, REVERSED])).error?.includes("locked"));
  check("게임 전에는 체크 거부", (await rpc(A, "bingo_toggle", [roomId, 1])).error?.includes("not_playing"));
  const started = (await rpc(B, "bingo_lock_board", [roomId])).data;
  check("둘 다 잠그면 시작하고 서로 배치 공개", started?.status === "playing" && JSON.stringify(started.partner_layout) === JSON.stringify(ORDERED), started);
  check("시작 뒤 목록 수정 거부", (await rpc(A, "bingo_set_items", [roomId, ITEMS])).error?.includes("locked"));

  // 첫 줄(1~5)을 채우면 A는 가로 1빙고, B(거꾸로 배치)는 마지막 줄 1빙고예요.
  for (const number of [1, 2, 3, 4, 5]) await rpc(A, "bingo_toggle", [roomId, number]);
  const oneLine = (await rpc(B, "bingo_get", [roomId])).data;
  check("체크는 둘이 공유하고 줄 수는 각자 계산", oneLine.checked.length === 5 && oneLine.my_lines === 1 && oneLine.partner_lines === 1, oneLine);
  await rpc(B, "bingo_toggle", [roomId, 5]);
  check("체크 해제", (await rpc(A, "bingo_get", [roomId])).data.my_lines === 0);
  await rpc(B, "bingo_toggle", [roomId, 5]);
  check("소원은 이긴 사람만", (await rpc(A, "bingo_set_wish", [roomId, "소원"])).error?.includes("not_winner"));

  // 1열(1,6,11,16,21)을 채우면 A는 세로 줄, B는 거꾸로라 5열이 돼요. 대각선을 더해 A만 3빙고를 먼저 만들어요.
  for (const number of [6, 11, 16, 21]) await rpc(A, "bingo_toggle", [roomId, number]);
  const twoLines = (await rpc(A, "bingo_get", [roomId])).data;
  check("2빙고", twoLines.my_lines === 2 && twoLines.status === "playing", twoLines);
  for (const number of [7, 13, 19]) await rpc(B, "bingo_toggle", [roomId, number]);
  const beforeWin = (await rpc(A, "bingo_get", [roomId])).data;
  check("대각선 하나 남기고 아직 진행 중", beforeWin.status === "playing");
  const finished = (await rpc(A, "bingo_toggle", [roomId, 25])).data;
  check("같은 체크로 둘 다 3빙고면 둘 다 승리", finished.status === "done" && finished.winner === "both" && finished.my_lines >= 3 && finished.partner_lines >= 3, finished);
  check("끝난 뒤 체크 거부", (await rpc(B, "bingo_toggle", [roomId, 8])).error?.includes("not_playing"));
  check("빈 소원 거부", (await rpc(A, "bingo_set_wish", [roomId, "  "])).error?.includes("bad_wish"));
  await rpc(A, "bingo_set_wish", [roomId, "주말에 맛있는 거 사 주기"]);
  const wishView = (await rpc(B, "bingo_get", [roomId])).data;
  check("상대 소원이 보여요", wishView.partner_wish === "주말에 맛있는 거 사 주기" && wishView.winner === "both", wishView);

  const second = (await rpc(A, "bingo_create")).data;
  await rpc(B, "bingo_join", [second.code]);
  await rpc(A, "bingo_save_board", [second.id, ORDERED]);
  await rpc(B, "bingo_save_board", [second.id, ORDERED.map((number) => (number % 25) + 1)]);
  await rpc(A, "bingo_lock_board", [second.id]);
  await rpc(B, "bingo_lock_board", [second.id]);
  for (const number of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) await rpc(B, "bingo_toggle", [second.id, number]);
  const aWins = (await rpc(B, "bingo_get", [second.id])).data;
  check("한 사람만 3빙고면 그 사람이 승리", aWins.status === "done" && aWins.winner === "partner", aWins);
  check("진 사람은 소원 거부", (await rpc(B, "bingo_set_wish", [second.id, "소원"])).error?.includes("not_winner"));

  await rpc(A, "bingo_close", [second.id]);
  check("닫은 방은 목록과 조회에서 빠져요", !(await rpc(B, "bingo_my_rooms")).data.some((room) => room.id === second.id) && (await rpc(B, "bingo_get", [second.id])).error?.includes("not_member"));
  for (let i = 0; i < 3; i++) await rpc(C, "bingo_create");
  check("진행 중인 방은 3개까지", (await rpc(C, "bingo_create")).error?.includes("too_many_rooms"));
  check("사용자 id가 응답에 없어요", ![A, B].some((userId) => JSON.stringify(wishView).includes(userId)));
  check("빙고 표 직접 조회 거부", (await as(A, "select * from public.bingo_boards")).error?.includes("permission denied"));
  check("손님은 빙고 함수 거부", (await rpc(null, "bingo_my_rooms")).error?.includes("permission denied"));
}

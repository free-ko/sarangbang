import { SPOTS } from "@/entities/scene";
import { OUTINGS } from "./lines";
import type { IMeetupOffer, IMeetupOuting, IMeetupPromise, IMeetupRoom } from "./meetupTypes";

const ONE_SECOND_MS = 1000;
const ONE_MINUTE_SEC = 60;

export function formatRemaining(remainingMs: number) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / ONE_SECOND_MS));
  return `${Math.floor(totalSeconds / ONE_MINUTE_SEC)}:${String(totalSeconds % ONE_MINUTE_SEC).padStart(2, "0")}`;
}

interface IMeetupBarTextParams {
  promise: IMeetupPromise | null;
  room: IMeetupRoom | null;
  outing: IMeetupOuting | null;
  isPartnerWaiting: boolean;
  now: number;
}

export function meetupBarText({ promise, room, outing, isPartnerWaiting, now }: IMeetupBarTextParams) {
  if (promise && !room) {
    const spotName = SPOTS[promise.spot].name;
    const remaining = formatRemaining(promise.deadline - now);
    if (isPartnerWaiting) return `${promise.partner}님이 ${spotName}에서 기다리고 있어요 · ${remaining}`;
    return `${promise.partner}님과 ${spotName} 약속 · ${remaining} 남음`;
  }
  if (!outing) return null;
  if (outing.kind === "movie") return `${outing.partner}님과 영화 보는 중 · 스크린 앞에서 Space로 창을 열어요`;
  return `${outing.partner}님과 같이 걷는 중 · ${formatRemaining((outing.endsAt ?? now) - now)} 남음 · 영화관에 들어가면 같이 영화를 봐요`;
}

export function offerCopy(offer: IMeetupOffer) {
  if (offer.type === "promise") {
    const spotName = SPOTS[offer.spot!].name;
    return {
      title: "카페 약속 신청",
      sub: `${offer.from}님이 둘이서 이야기하고 싶대요`,
      quote: `카페 ${spotName}로 와 주세요. 기다릴게요!`,
      note: `수락하면 2분 안에 카페 ${spotName}로 가야 해요. 둘이 만나면 다른 사람은 들을 수 없는 조용한 자리가 열려요.`,
    };
  }
  const outing = OUTINGS[offer.kind!];
  if (offer.kind === "movie") {
    return {
      title: "같이 영화 보기 신청",
      sub: `${offer.from}님이 ${outing.asked}`,
      quote: outing.ask,
      note: "수락하면 같이 영화관 커플석에 앉아요. 둘 중 한 사람이 영화 다 봤어요를 누르거나 영화관을 나가면 끝나요.",
    };
  }
  return {
    title: "같이 산책하기 신청",
    sub: `${offer.from}님이 ${outing.asked}`,
    quote: outing.ask,
    note: `수락하면 1분 동안 ${offer.from}님 옆을 따라 걸어요. 방향키를 누르면 산책이 끝나요.`,
  };
}

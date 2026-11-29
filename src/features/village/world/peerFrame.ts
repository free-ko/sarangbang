import { BUMP_DIST, CONFESS_DIST, COUPLE, COUPLE_KEEP_OUT, ROOM_KEEP_OUT, SPOTS, WORLD_H, WORLD_W, charDistance, type IPoint, type TSpotId } from "@/entities/scene";
import type { IPeerMeta, IPeerState } from "../realtime";
import { say } from "./effects";
import type { IMoveAttempt } from "./useGameLoop";

const ROOM_DOTS_MS = 2600;

export interface INearPeer extends IPoint {
  sid: string;
  name: string;
  level: number;
}

interface IKeepOutCircle extends IPoint {
  radius: number;
}

interface IDrawPeerParams {
  element: HTMLDivElement;
  state: IPeerState;
  isMuted: boolean;
}

function drawPeer({ element, state, isMuted }: IDrawPeerParams) {
  element.hidden = !state.isKnown;
  element.style.transform = `translate(${state.x}px,${state.y}px)`;
  element.style.zIndex = String(Math.round(state.y));
  element.classList.toggle("walking", !!(state.dx || state.dy));
  element.querySelector(".flip")?.classList.toggle("left", state.face === "left");
  element.classList.toggle("muted", isMuted);
}

function drawMapDot(dot: HTMLSpanElement | undefined, { state, isVisible }: { state: IPeerState; isVisible: boolean }) {
  if (!dot) return;
  dot.hidden = !isVisible || !state.isKnown;
  dot.style.left = `${(state.x / WORLD_W) * 100}%`;
  dot.style.top = `${(state.y / WORLD_H) * 100}%`;
}

export interface IRenderPeersParams {
  peers: IPeerMeta[];
  states: Map<string, IPeerState>;
  elements: Map<string, HTMLDivElement>;
  mapDots: Map<string, HTMLSpanElement>;
  mutedPeers: Set<string>;
  mySid: string;
  partnerSid: string | null;
  player: IPoint;
  isMapVisible: boolean;
  isRoomDotsDue: boolean;
}

export function renderPeers({ peers, states, elements, mapDots, mutedPeers, mySid, partnerSid, player, isMapVisible, isRoomDotsDue }: IRenderPeersParams) {
  let nearest: INearPeer | null = null;
  let nearestDistance = CONFESS_DIST;
  for (const peer of peers) {
    const state = states.get(peer.sid);
    const element = elements.get(peer.sid);
    if (!state || !element) continue;
    drawPeer({ element, state, isMuted: mutedPeers.has(peer.sid) });
    drawMapDot(mapDots.get(peer.sid), { state, isVisible: isMapVisible });
    // [정책]: 둘만의 자리에 앉은 두 사람 위로는 "…" 말풍선만 보여요 (R-29).
    const isInOthersRoom = !!peer.seat && peer.seat in SPOTS && peer.with !== mySid;
    if (isInOthersRoom && isRoomDotsDue) say(element, { text: "…", durationMs: ROOM_DOTS_MS });
    const isUnavailable = !state.isKnown || peer.sid === partnerSid || peer.with === mySid || !!peer.seat;
    if (isUnavailable) continue;
    const distance = charDistance(state, player);
    if (distance >= nearestDistance) continue;
    nearestDistance = distance;
    nearest = { sid: peer.sid, name: peer.nickname, x: state.x, y: state.y, level: peer.level };
  }
  return nearest;
}

function keepOutCircle(seat: string): IKeepOutCircle | null {
  if (seat === "couple") return { x: COUPLE.x, y: COUPLE.y, radius: COUPLE_KEEP_OUT };
  if (seat in SPOTS) return { ...SPOTS[seat as TSpotId], radius: ROOM_KEEP_OUT };
  return null;
}

const distanceTo = (circle: IPoint, point: IPoint) => Math.hypot(point.x - circle.x, point.y - circle.y);

export interface IFindBlockingPeerParams {
  peers: IPeerMeta[];
  states: Map<string, IPeerState>;
  mySid: string;
  partnerSid: string | null;
  move: IMoveAttempt;
}

export type TBlockResult = { kind: "free" } | { kind: "seat" } | { kind: "bump"; sid: string; state: IPeerState };

export function findBlockingPeer({ peers, states, mySid, partnerSid, move }: IFindBlockingPeerParams): TBlockResult {
  for (const peer of peers) {
    const state = states.get(peer.sid);
    // [정책]: 다른 사람의 둘만의 자리와 커플석 근처에는 들어갈 수 없어요 (R-29, US-29).
    const circle = peer.seat && peer.with !== mySid ? keepOutCircle(peer.seat) : null;
    if (circle) {
      const nextDistance = distanceTo(circle, move.to);
      if (nextDistance < circle.radius && nextDistance < distanceTo(circle, move.from)) return { kind: "seat" };
    }
    if (!state?.isKnown || peer.sid === partnerSid || peer.with === mySid) continue;
    const distance = charDistance(state, move.to);
    if (distance < BUMP_DIST && distance < charDistance(state, move.from)) return { kind: "bump", sid: peer.sid, state };
  }
  return { kind: "free" };
}

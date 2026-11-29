import type { IFacingPoint, IPoint, TSceneId, TSpotId } from "@/entities/scene";
import type { ILoveResult } from "@/shared/supabase";
import type { TOutingKind } from "./lines";
import type { IRoomMessage } from "./RoomChatModal";

export type TRequestType = "promise" | "outing";
export type TRequestVia = "scene" | "room";
export type TOutingEndReason = "time" | "movie" | "break" | "remote";

export interface IMeetupSpeech {
  text: string;
  durationMs?: number;
}

export interface IMeetupFloaty {
  html: string;
  className?: string;
}

export interface IMeetupContext {
  mySid: () => string;
  scene: () => TSceneId;
  me: () => IPoint;
  peerName: (sid: string) => string | null;
  peerPos: (sid: string) => IFacingPoint | null;
  sendScene: (event: string, payload: Record<string, unknown>) => void;
  goScene: (scene: TSceneId) => void;
  teleport: (position: IFacingPoint) => void;
  sayMe: (speech: IMeetupSpeech) => void;
  sayPeer: (sid: string, speech: IMeetupSpeech) => void;
  bigHeart: (point: IPoint) => void;
  burst: (point: IPoint) => void;
  floatyMe: (floaty: IMeetupFloaty) => void;
  addChat: (kind: string, text: string) => void;
  applyLove: (result: ILoveResult, reason: string) => void;
  openCinema: () => void;
  setLonely: (isLonely: boolean) => void;
}

export interface IMeetupPromise {
  id: string;
  partnerSid: string;
  partner: string;
  spot: TSpotId;
  role: "from" | "to";
  deadline: number;
}

export interface IMeetupOuting {
  id: string;
  partnerSid: string;
  partner: string;
  kind: TOutingKind;
  role: "leader" | "follower";
  endsAt: number | null;
}

export interface IMeetupOffer {
  type: TRequestType;
  id: string;
  fromSid: string;
  from: string;
  spot?: TSpotId;
  kind?: TOutingKind;
  via: TRequestVia;
  until: number;
}

export interface IPendingRequest {
  type: TRequestType;
  id: string;
  partnerSid: string;
  partner: string;
  spot?: TSpotId;
  kind?: TOutingKind;
  via: TRequestVia;
}

export interface IMeetupRoom {
  log: IRoomMessage[];
  asked: TOutingKind | null;
  askedId: string | null;
  isOutingLocked: boolean;
}

export interface ILonelyState {
  partner: string;
  count: number;
  promiseId: string;
}

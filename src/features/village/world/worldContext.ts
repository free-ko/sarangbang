import type { IPoint, TSceneId } from "@/entities/scene";
import type { IFloaty, ISpeech } from "./effects";
import type { TModalKind } from "./modalKind";

export interface IChatMessage {
  author: string;
  text: string;
  isMine?: boolean;
}

export interface IWorldFx {
  sayMe: (speech: ISpeech) => void;
  sayPeer: (sid: string, speech: ISpeech) => void;
  floatyAt: (floaty: IFloaty) => void;
  burstAt: (point: IPoint) => void;
  bigHeartAt: (point: IPoint) => void;
  aboveMyHead: (lift: number) => IPoint;
  headSize: () => number;
}

export interface IPeerLookup {
  mySid: () => string;
  isMine: (sid: string) => boolean;
  isMuted: (sid: string) => boolean;
  positionOf: (sid: string) => IPoint | null;
  nameOf: (sid: string) => string | null;
}

export interface IWorldChat {
  addChat: (kind: string, text: string) => void;
  addMessage: (message: IChatMessage) => void;
  sceneTag: () => string;
  currentScene: () => TSceneId;
  sendToScene: (event: string, payload: Record<string, unknown>) => void;
}

export interface IWorldModalControl {
  isOpen: () => boolean;
  open: (modal: TModalKind) => void;
  close: () => void;
}

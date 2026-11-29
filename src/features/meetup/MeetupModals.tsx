"use client";

import { SPOTS } from "@/entities/scene";
import type { TOutingKind } from "./lines";
import { LonelyModal } from "./LonelyModal";
import { offerCopy } from "./meetupText";
import type { ILonelyState, IMeetupOffer, IMeetupPromise, IMeetupRoom } from "./meetupTypes";
import { OfferModal } from "./OfferModal";
import { RoomChatModal } from "./RoomChatModal";

interface IMeetupModalsProps {
  lonely: ILonelyState | null;
  room: IMeetupRoom | null;
  isRoomOpen: boolean;
  promise: IMeetupPromise | null;
  offer: IMeetupOffer | null;
  onConsole: () => void;
  onSendRoom: (text: string) => void;
  onAskOuting: (kind: TOutingKind) => void;
  onAnswer: (isAccepted: boolean) => void;
  onLeaveRoom: (isBlocking: boolean) => void;
}

export function MeetupModals({ lonely, room, isRoomOpen, promise, offer, onConsole, onSendRoom, onAskOuting, onAnswer, onLeaveRoom }: IMeetupModalsProps) {
  if (lonely) return <LonelyModal partner={lonely.partner} count={lonely.count} onCoffee={onConsole} />;
  if (room && isRoomOpen && promise) {
    return (
      <RoomChatModal
        partner={promise.partner}
        spotName={SPOTS[promise.spot].name}
        log={room.log}
        asked={room.asked}
        isOutingLocked={room.isOutingLocked}
        onSend={onSendRoom}
        onAskOuting={onAskOuting}
        onAnswerOuting={onAnswer}
        onLeave={onLeaveRoom}
      />
    );
  }
  if (!offer || offer.via !== "scene") return null;
  const copy = offerCopy(offer);
  return <OfferModal key={offer.id} title={copy.title} sub={copy.sub} quote={copy.quote} note={copy.note} until={offer.until} onAnswer={onAnswer} />;
}

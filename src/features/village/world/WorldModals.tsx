"use client";

import type { ComponentProps, RefObject } from "react";
import type { TSceneId, TSpotId } from "@/entities/scene";
import { BingoModal } from "@/features/bingo";
import { CinemaModal, type ICinemaState, type TCinemaAction, type TCinemaResponse } from "@/features/cinema";
import { FeedbackModal } from "@/features/feedback";
import { FortuneModal, type TLuckyPlace } from "@/features/fortune";
import { LevelUpModal } from "@/features/growth";
import { JukeboxModal } from "@/features/jukebox";
import { BoardModal, BottleModal, InboxModal, LetterModal } from "@/features/letters";
import { ConfessModal, OfferModal, ReplyModal, type TOutingKind } from "@/features/meetup";
import { MusicModal, type TMusicAction, type TMusicResponse, type TMusicState } from "@/features/music";
import { NpcModal } from "@/features/npc";
import { OwnerLetterModal } from "@/features/ownerLetters";
import { ProfileModal, type IMe } from "@/features/profile";
import type { TQuestProgress } from "@/features/quests";
import { TourModal } from "@/features/tour";
import { TravelModal } from "@/features/travel";
import { WishModal, type IWishBoard } from "@/features/wishes";
import type { ILoveResult } from "@/shared/supabase";
import { MobileChat, MobileMenu, type IChatLine, type THotbarKey } from "../hud";
import type { TLobbyCounts } from "../realtime";
import type { IPeerTarget, TModalKind } from "./modalKind";

interface IPlayback<TState> {
  state: TState;
  offset: number;
  duration: number;
}

export interface IWorldModalsData {
  me: IMe;
  love: number;
  level: number;
  quests: TQuestProgress;
  unread: number;
  scene: TSceneId;
  people: number;
  lobbyCounts?: TLobbyCounts;
  fortuneSuggestion: ComponentProps<typeof FortuneModal>["suggested"];
  cinema: IPlayback<ICinemaState>;
  music: IPlayback<TMusicState>;
  movieDateWith: string | null;
  wishBoard: IWishBoard;
  hasPromise: boolean;
  promiseWith: string | null;
  outingWith: string | null;
  chatLines: IChatLine[];
  mobileChatInputRef: RefObject<HTMLInputElement | null>;
  isMuted: boolean;
  isNotifyOn: boolean;
  hasNewOwnerReply: boolean;
}

export interface IWorldModalsActions {
  openModal: (modal: TModalKind) => void;
  closeModal: () => void;
  sendLetter: (result: ILoveResult) => void;
  applyLove: (result: ILoveResult, reason: string) => void;
  markRead: () => void;
  listenSong: (title: string, artist: string) => void;
  seeFortune: (summary: string) => void;
  goLucky: (place: TLuckyPlace) => void;
  travel: (scene: TSceneId) => void;
  confess: (target: IPeerTarget, text: string) => void;
  askPromise: (target: IPeerTarget, spot: TSpotId) => void;
  askOuting: (target: IPeerTarget, kind: TOutingKind) => void;
  inviteMusic: (target: IPeerTarget) => void;
  mutePeer: (target: IPeerTarget) => void;
  reportPeer: (target: IPeerTarget, reason: string) => void;
  replyConfess: (toSid: string, reply: string) => void;
  changeCinema: (response: TCinemaResponse, action: TCinemaAction) => void;
  reactCinema: (text: string) => void;
  endMovieDate: () => void;
  brag: () => void;
  changeMusic: (response: TMusicResponse, action: TMusicAction) => void;
  reloadWishes: () => void;
  hangWish: (result: ILoveResult) => void;
  answerMusic: (target: IPeerTarget, isAccepted: boolean) => void;
  hotbar: (key: THotbarKey) => void;
  toggleSound: () => void;
  toggleNotify: () => void;
  sendChat: (text: string) => void;
}

interface IWorldModalsProps {
  modal: TModalKind;
  data: IWorldModalsData;
  actions: IWorldModalsActions;
}

export function WorldModals({ modal, data, actions }: IWorldModalsProps) {
  if (!modal) return null;
  const { me } = data;
  const { openModal, closeModal } = actions;

  switch (modal.kind) {
    case "npc":
      return (
        <NpcModal
          love={data.love}
          color={me.color}
          hasNewOwnerReply={data.hasNewOwnerReply}
          onEditProfile={() => openModal({ kind: "profile" })}
          onWriteOwnerLetter={() => openModal({ kind: "ownerLetter" })}
          onClose={closeModal}
        />
      );
    case "ownerLetter":
      return <OwnerLetterModal onBack={() => openModal({ kind: "npc" })} onClose={closeModal} />;
    case "profile":
      return <ProfileModal me={{ ...me, love: data.love, level: data.level }} onClose={closeModal} />;
    case "letter":
      return <LetterModal nickname={me.nickname} onClose={closeModal} onSent={actions.sendLetter} />;
    case "bottle":
      return <BottleModal from="beach" onClose={closeModal} onLove={actions.applyLove} />;
    case "board":
      return <BoardModal onClose={closeModal} onOpen={(letterId) => openModal({ kind: "boardLetter", letterId })} />;
    case "boardLetter":
      return <BottleModal from="board" letterId={modal.letterId} onBack={() => openModal({ kind: "board" })} onClose={closeModal} onLove={actions.applyLove} />;
    case "inbox":
      return <InboxModal onClose={closeModal} onWrite={() => openModal({ kind: "letter" })} onRead={actions.markRead} />;
    case "feedback":
      return <FeedbackModal isAdmin={me.is_admin} onClose={closeModal} />;
    case "jukebox":
      return <JukeboxModal isQuestDone={(data.quests.song ?? 0) >= 1} onClose={closeModal} onListen={(song) => actions.listenSong(song.title, song.artist)} />;
    case "fortune":
      return <FortuneModal suggested={data.fortuneSuggestion} onClose={closeModal} onGoLucky={actions.goLucky} onSeen={actions.seeFortune} />;
    case "travel":
      return <TravelModal counts={data.lobbyCounts} scene={data.scene} hasPromise={data.hasPromise} onClose={closeModal} onGo={actions.travel} />;
    case "confess": {
      const target = { sid: modal.sid, name: modal.name };
      return (
        <ConfessModal
          name={modal.name}
          isInSubway={data.scene === "subway"}
          promiseWith={data.promiseWith}
          outingWith={data.outingWith}
          onClose={closeModal}
          onConfess={(text) => actions.confess(target, text)}
          onPromise={(spot) => actions.askPromise(target, spot)}
          onOuting={(kind) => actions.askOuting(target, kind)}
          onMusic={() => actions.inviteMusic(target)}
          onMute={() => actions.mutePeer(target)}
          onReport={(reason) => actions.reportPeer(target, reason)}
        />
      );
    }
    case "reply":
      return <ReplyModal name={modal.name} line={modal.line} onClose={closeModal} onReply={(reply) => actions.replyConfess(modal.sid, reply)} />;
    case "cinema":
      return (
        <CinemaModal
          state={data.cinema.state}
          offset={data.cinema.offset}
          duration={data.cinema.state.video_id ? data.cinema.duration : 0}
          people={data.people}
          dateWith={data.movieDateWith}
          onClose={closeModal}
          onChanged={actions.changeCinema}
          onReact={actions.reactCinema}
          onEndDate={actions.endMovieDate}
        />
      );
    case "levelUp":
      return <LevelUpModal level={modal.level} color={me.color} onClose={closeModal} onBrag={actions.brag} />;
    case "music":
      return (
        <MusicModal
          state={data.music.state}
          offset={data.music.offset}
          duration={data.music.state.video_id ? data.music.duration : 0}
          people={data.people}
          onChanged={actions.changeMusic}
          onClose={closeModal}
        />
      );
    case "wish":
      return <WishModal board={data.wishBoard} isAdmin={me.is_admin} onClose={closeModal} onChanged={actions.reloadWishes} onHung={actions.hangWish} />;
    case "musicOffer":
      return (
        <OfferModal
          key={modal.sid + modal.until}
          title="음악 같이 듣기 신청"
          sub={`${modal.name}님이 같이 음악 듣고 싶대요`}
          quote="카페에서 음악 같이 들을래요?"
          note="수락하면 카페 음악 코너로 가요. 카페에 있는 사람은 모두 같은 곡을 같은 시간으로 들어요."
          until={modal.until}
          onAnswer={(isAccepted) => actions.answerMusic({ sid: modal.sid, name: modal.name }, isAccepted)}
        />
      );
    case "bingo":
      return <BingoModal onClose={closeModal} />;
    case "tour":
      return <TourModal color={me.color} onClose={closeModal} />;
    case "mmenu":
      return (
        <MobileMenu
          quests={data.quests}
          unread={data.unread}
          isMuted={data.isMuted}
          isNotifyOn={data.isNotifyOn}
          onClose={closeModal}
          onHotbar={actions.hotbar}
          onInbox={() => openModal({ kind: "inbox" })}
          onFeedback={() => openModal({ kind: "feedback" })}
          onTour={() => openModal({ kind: "tour" })}
          onToggleSound={actions.toggleSound}
          onToggleNotify={actions.toggleNotify}
        />
      );
    case "mchat":
      return <MobileChat lines={data.chatLines} inputRef={data.mobileChatInputRef} onSend={actions.sendChat} onClose={closeModal} />;
  }
}

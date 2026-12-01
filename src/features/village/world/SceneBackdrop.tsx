"use client";

import type { Ref } from "react";
import type { TSceneId } from "@/entities/scene";
import { CinemaScreen, type ICinemaState } from "@/features/cinema";
import { FestiveLayer, type festiveMode } from "@/features/festive";
import { CafeMusicArt, type TMusicState } from "@/features/music";
import { SkyBody, WeatherLayer, isDaytime, type useWeather } from "@/features/weather";
import { WishTree, type IWishBoard } from "@/features/wishes";
import { BoardGameArt } from "./BoardGameArt";
import { CafeArt } from "./CafeArt";
import { CinemaArt } from "./CinemaArt";
import { StreetArt } from "./StreetArt";
import { SubwayArt } from "./SubwayArt";
import { NpcBubble, VillageArt } from "./VillageArt";

const SKY_SCENES: readonly TSceneId[] = ["village", "street"];

interface IScreenPlayback<TState> {
  state: TState;
  offset: number;
  onDuration: (duration: number) => void;
  onTogglePause: () => void;
}

interface ISceneBackdropProps {
  scene: TSceneId;
  npcBubbleRef: Ref<HTMLDivElement>;
  hasMetNpc: boolean;
  weather: ReturnType<typeof useWeather>;
  festive: ReturnType<typeof festiveMode>;
  wishBoard: IWishBoard;
  music: IScreenPlayback<TMusicState>;
  cinema: IScreenPlayback<ICinemaState>;
}

const isPlaying = (state: ICinemaState) => !!state.video_id && state.paused_at === null;

export function SceneBackdrop({ scene, npcBubbleRef, hasMetNpc, weather, festive, wishBoard, music, cinema }: ISceneBackdropProps) {
  const hasSky = SKY_SCENES.includes(scene);
  return (
    <>
      {scene === "village" && (
        <div className="scene">
          <VillageArt />
          <NpcBubble ref={npcBubbleRef} hasMet={hasMetNpc} />
        </div>
      )}
      {scene === "subway" && <SubwayArt />}
      {scene === "boardgame" && <BoardGameArt />}
      {scene === "street" && <StreetArt />}
      {scene === "cafe" && (
        <>
          <CafeArt />
          <CafeMusicArt
            isPlaying={isPlaying(music.state)}
            screen={(screenProps) => (
              <CinemaScreen
                state={music.state}
                offset={music.offset}
                onDuration={music.onDuration}
                liveText={music.state.title ?? "카페 음악"}
                onTogglePause={music.onTogglePause}
                {...screenProps}
              />
            )}
          />
        </>
      )}
      {scene === "street" && <WishTree wishes={wishBoard.wishes} total={wishBoard.total} isFestive={festive === "christmas"} />}
      {hasSky && <SkyBody sky={weather?.sky ?? null} />}
      {weather && hasSky && <WeatherLayer weather={{ ...weather, isDay: isDaytime() }} />}
      {festive !== "none" && <FestiveLayer scene={scene} mode={festive} isSnowing={weather?.sky === "snow"} />}
      {scene === "cinema" && (
        <CinemaArt
          screen={<CinemaScreen state={cinema.state} offset={cinema.offset} onDuration={cinema.onDuration} onTogglePause={cinema.onTogglePause} />}
          isBeamOn={isPlaying(cinema.state)}
        />
      )}
    </>
  );
}

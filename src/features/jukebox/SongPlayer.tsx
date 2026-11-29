"use client";

import { useEffect, useRef, useState } from "react";
import { loadYouTube, type IYouTubePlayer } from "@/features/cinema";

const SONG_PLAYER_VARS = { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 };

interface ISongPlayerProps {
  videoId: string;
  fallbackUrl: string;
}

export function SongPlayer({ videoId, fallbackUrl }: ISongPlayerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [hasFailed, setHasFailed] = useState<boolean>(false);

  useEffect(
    function mountYouTubePlayer() {
      const host = hostRef.current;
      if (!host) return;
      let isCancelled = false;
      let player: IYouTubePlayer | null = null;
      const mountPoint = document.createElement("div");
      host.appendChild(mountPoint);
      loadYouTube()
        .then((youTube) => {
          if (isCancelled) return;
          player = new youTube.Player(mountPoint, {
            videoId,
            width: "100%",
            height: "100%",
            playerVars: SONG_PLAYER_VARS,
            events: { onError: () => setHasFailed(true) },
          });
        })
        .catch(() => setHasFailed(true));
      return function unmountYouTubePlayer() {
        isCancelled = true;
        player?.destroy();
        mountPoint.remove();
      };
    },
    [videoId],
  );

  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", border: "2.5px solid var(--ink)", borderRadius: 12, overflow: "hidden", background: "#15141B" }}>
      <div ref={hostRef} style={{ position: "absolute", inset: 0 }} />
      {hasFailed && (
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center", padding: 16, background: "#15141B", color: "#FFF8EE" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
            <span>이 영상은 여기서 틀 수 없어요</span>
            <a className="btn small" href={fallbackUrl} target="_blank" rel="noopener noreferrer">
              유튜브에서 듣기
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

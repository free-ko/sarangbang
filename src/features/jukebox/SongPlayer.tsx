"use client";

import { useEffect, useRef, useState } from "react";
import { loadYouTube, type IYouTubePlayer } from "@/features/cinema";

/** 주크박스 창 안에서 바로 재생해요. 퍼가기가 막혔거나 영상이 없으면 유튜브 링크를 대신 보여 줘요 */
export function SongPlayer({ videoId, fallbackUrl }: { videoId: string; fallbackUrl: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let player: IYouTubePlayer | null = null;
    const mount = document.createElement("div");
    host.appendChild(mount);
    loadYouTube()
      .then((YT) => {
        if (cancelled) return;
        player = new YT.Player(mount, {
          videoId,
          width: "100%",
          height: "100%",
          playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
          events: { onError: () => setFailed(true) },
        });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      player?.destroy();
      mount.remove();
    };
  }, [videoId]);

  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", border: "2.5px solid var(--ink)", borderRadius: 12, overflow: "hidden", background: "#15141B" }}>
      <div ref={hostRef} style={{ position: "absolute", inset: 0 }} />
      {failed && (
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

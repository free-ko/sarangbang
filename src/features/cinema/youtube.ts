const YOUTUBE_IFRAME_API_URL = "https://www.youtube.com/iframe_api";

export interface IYouTubePlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  mute(): void;
  unMute(): void;
  isMuted(): boolean;
  destroy(): void;
}

interface IYouTubePlayerEvent {
  data: number;
}

interface IYouTubePlayerOptions {
  videoId: string;
  width?: string | number;
  height?: string | number;
  playerVars?: Record<string, number | string>;
  events?: {
    onReady?: () => void;
    onError?: (event: IYouTubePlayerEvent) => void;
    onStateChange?: (event: IYouTubePlayerEvent) => void;
  };
}

interface IYouTubeNamespace {
  Player: new (element: HTMLElement, options: IYouTubePlayerOptions) => IYouTubePlayer;
  PlayerState: { PLAYING: number; PAUSED: number; BUFFERING: number; ENDED: number; CUED: number };
}

declare global {
  interface Window {
    YT?: IYouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let youTubeApiPromise: Promise<IYouTubeNamespace> | null = null;

export function loadYouTube(): Promise<IYouTubeNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  youTubeApiPromise ??= new Promise((resolve, reject) => {
    const previousReadyHandler = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function handleYouTubeApiReady() {
      previousReadyHandler?.();
      if (window.YT) resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = YOUTUBE_IFRAME_API_URL;
    script.async = true;
    script.onerror = function handleYouTubeApiLoadError() {
      youTubeApiPromise = null;
      reject(new Error("youtube_api"));
    };
    document.head.appendChild(script);
  });
  return youTubeApiPromise;
}

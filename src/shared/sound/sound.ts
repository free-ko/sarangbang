"use client";

// 소리는 Web Audio로 직접 만들어요. 파일이 필요 없어요 (PRD 8. 고백 문구와 소리).
// 소리 켜기 · 끄기는 이 브라우저에 저장해서, 다시 접속해도 그대로예요 (US-19).

export type TSoundKind = "chime" | "bump" | "door" | "pop" | "sad";

const KEY = "sarangbang:muted";
const listeners = new Set<() => void>();
let ctx: AudioContext | null = null;

export const mutedStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  get(): boolean {
    try {
      return window.localStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  },
  set(muted: boolean) {
    try {
      window.localStorage.setItem(KEY, muted ? "1" : "0");
    } catch {
      // 저장하지 못하면 이번 접속에서만 바뀌어요
    }
    listeners.forEach((l) => l());
  },
};

function tone(ac: AudioContext, freq: number, start: number, dur: number, vol: number, type: OscillatorType = "sine") {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g);
  g.connect(ac.destination);
  o.start(start);
  o.stop(start + dur + 0.05);
}

/** 브라우저는 사용자가 한 번 누른 뒤에만 소리를 내요. 그 전에는 조용히 넘어가요 */
export function sound(kind: TSoundKind) {
  if (mutedStore.get()) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;
    if (kind === "chime") {
      tone(ctx, 880, t, 0.45, 0.2);
      tone(ctx, 1318.5, t + 0.13, 0.7, 0.2);
    } else if (kind === "bump") tone(ctx, 150, t, 0.18, 0.3, "triangle");
    else if (kind === "door") {
      tone(ctx, 659.3, t, 0.3, 0.14);
      tone(ctx, 523.3, t + 0.25, 0.4, 0.14);
    } else if (kind === "pop") {
      tone(ctx, 1046.5, t, 0.08, 0.15);
      tone(ctx, 1318.5, t + 0.08, 0.08, 0.15);
      tone(ctx, 1568, t + 0.16, 0.12, 0.15);
    } else if (kind === "sad") {
      tone(ctx, 523.3, t, 0.4, 0.12, "triangle");
      tone(ctx, 440, t + 0.35, 0.4, 0.12, "triangle");
      tone(ctx, 349.2, t + 0.7, 0.9, 0.12, "triangle");
    }
  } catch {
    // 소리를 못 내도 기능에는 영향이 없어요
  }
}

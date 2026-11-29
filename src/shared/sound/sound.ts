"use client";

// [정책]: 소리 켜기 · 끄기는 이 브라우저에 저장해서, 다시 접속해도 그대로예요. (US-19)

export type TSoundKind = "chime" | "bump" | "door" | "pop" | "sad";

const MUTED_STORAGE_KEY = "sarangbang:muted";
const STORED_ON = "1";
const STORED_OFF = "0";
const SILENT_GAIN = 0.0001;
const ATTACK_SECONDS = 0.02;
const STOP_PADDING_SECONDS = 0.05;

const mutedListeners = new Set<() => void>();
let audioContext: AudioContext | null = null;

export const mutedStore = {
  subscribe(listener: () => void) {
    mutedListeners.add(listener);
    return () => {
      mutedListeners.delete(listener);
    };
  },
  get(): boolean {
    try {
      return window.localStorage.getItem(MUTED_STORAGE_KEY) === STORED_ON;
    } catch {
      return false;
    }
  },
  set(muted: boolean) {
    try {
      window.localStorage.setItem(MUTED_STORAGE_KEY, muted ? STORED_ON : STORED_OFF);
    } catch {
      // [라이브러리]: 저장소를 막은 브라우저에서는 localStorage가 예외를 던져요. 이때는 이번 접속에서만 바뀌어요.
    }
    mutedListeners.forEach((listener) => listener());
  },
};

interface ITone {
  frequency: number;
  delaySeconds: number;
  durationSeconds: number;
  volume: number;
  waveType?: OscillatorType;
}

const SOUND_TONES: Record<TSoundKind, ITone[]> = {
  chime: [
    { frequency: 880, delaySeconds: 0, durationSeconds: 0.45, volume: 0.2 },
    { frequency: 1318.5, delaySeconds: 0.13, durationSeconds: 0.7, volume: 0.2 },
  ],
  bump: [{ frequency: 150, delaySeconds: 0, durationSeconds: 0.18, volume: 0.3, waveType: "triangle" }],
  door: [
    { frequency: 659.3, delaySeconds: 0, durationSeconds: 0.3, volume: 0.14 },
    { frequency: 523.3, delaySeconds: 0.25, durationSeconds: 0.4, volume: 0.14 },
  ],
  pop: [
    { frequency: 1046.5, delaySeconds: 0, durationSeconds: 0.08, volume: 0.15 },
    { frequency: 1318.5, delaySeconds: 0.08, durationSeconds: 0.08, volume: 0.15 },
    { frequency: 1568, delaySeconds: 0.16, durationSeconds: 0.12, volume: 0.15 },
  ],
  sad: [
    { frequency: 523.3, delaySeconds: 0, durationSeconds: 0.4, volume: 0.12, waveType: "triangle" },
    { frequency: 440, delaySeconds: 0.35, durationSeconds: 0.4, volume: 0.12, waveType: "triangle" },
    { frequency: 349.2, delaySeconds: 0.7, durationSeconds: 0.9, volume: 0.12, waveType: "triangle" },
  ],
};

interface IPlayToneParams {
  context: AudioContext;
  baseTime: number;
  tone: ITone;
}

function playTone({ context, baseTime, tone }: IPlayToneParams) {
  const { frequency, delaySeconds, durationSeconds, volume, waveType = "sine" } = tone;
  const startTime = baseTime + delaySeconds;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = waveType;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(SILENT_GAIN, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + ATTACK_SECONDS);
  gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, startTime + durationSeconds);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + durationSeconds + STOP_PADDING_SECONDS);
}

export function sound(kind: TSoundKind) {
  if (mutedStore.get()) return;
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === "suspended") void audioContext.resume();
    const context = audioContext;
    const baseTime = context.currentTime;
    SOUND_TONES[kind].forEach((tone) => playTone({ context, baseTime, tone }));
  } catch {
    // [라이브러리]: 브라우저는 사용자가 한 번 누르기 전에는 소리를 막고 예외를 던질 수 있어요. 소리를 못 내도 기능에는 영향이 없어서 그냥 넘어가요.
  }
}

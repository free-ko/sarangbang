"use client";

const NPC_MET_KEY = "sarangbang:npcMet";
const listeners = new Set<() => void>();

export const npcMetStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get() {
    try {
      return window.localStorage.getItem(NPC_MET_KEY) === "1";
    } catch {
      return false;
    }
  },
  set() {
    try {
      window.localStorage.setItem(NPC_MET_KEY, "1");
    } catch {
      // [정책]: 저장하지 못하면 다음 접속에 말풍선이 다시 보일 뿐이에요.
    }
    listeners.forEach((listener) => listener());
  },
};

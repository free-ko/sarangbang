"use client";

// 답장 알림 (브라우저 알림). 켜기 · 끄기는 이 브라우저에만 저장해요.
const KEY = "sarangbang:notify";
const listeners = new Set<() => void>();

export const notifyStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  get(): boolean {
    try {
      return window.localStorage.getItem(KEY) === "1" && typeof Notification !== "undefined" && Notification.permission === "granted";
    } catch {
      return false;
    }
  },
  /** 켜려면 브라우저 권한을 물어요. 거절하면 꺼진 채로 둬요 */
  async set(on: boolean): Promise<boolean> {
    let ok = on;
    if (on) {
      if (typeof Notification === "undefined") ok = false;
      else ok = (Notification.permission === "granted" ? "granted" : await Notification.requestPermission()) === "granted";
    }
    try {
      window.localStorage.setItem(KEY, ok ? "1" : "0");
    } catch {
      // 저장하지 못하면 이번 접속에서만 바뀌어요
    }
    listeners.forEach((l) => l());
    return ok;
  },
};

/** 다른 탭을 보고 있을 때만 알림을 띄워요 */
export function notifyIfHidden(title: string, body: string) {
  if (!document.hidden || !notifyStore.get()) return;
  try {
    new Notification(title, { body, icon: "/icon.svg", tag: "sarangbang-reply" });
  } catch {
    // 알림을 못 띄워도 화면 안 알림은 그대로 나와요
  }
}

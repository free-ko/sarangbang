"use client";

const NOTIFY_STORAGE_KEY = "sarangbang:notify";
const STORED_ON = "1";
const STORED_OFF = "0";
const GRANTED_PERMISSION = "granted";
const REPLY_NOTIFICATION_TAG = "sarangbang-reply";
const NOTIFICATION_ICON_PATH = "/icon.svg";

const notifyListeners = new Set<() => void>();

async function requestNotificationPermission(): Promise<boolean> {
  if (typeof Notification === "undefined") return false;
  if (Notification.permission === GRANTED_PERMISSION) return true;
  return (await Notification.requestPermission()) === GRANTED_PERMISSION;
}

export const notifyStore = {
  subscribe(listener: () => void) {
    notifyListeners.add(listener);
    return () => {
      notifyListeners.delete(listener);
    };
  },
  get(): boolean {
    try {
      return (
        window.localStorage.getItem(NOTIFY_STORAGE_KEY) === STORED_ON &&
        typeof Notification !== "undefined" &&
        Notification.permission === GRANTED_PERMISSION
      );
    } catch {
      return false;
    }
  },
  async set(isRequested: boolean): Promise<boolean> {
    // [정책]: 켜려면 브라우저 권한을 물어요. 거절하면 꺼진 채로 둬요.
    const isEnabled = isRequested ? await requestNotificationPermission() : false;
    try {
      window.localStorage.setItem(NOTIFY_STORAGE_KEY, isEnabled ? STORED_ON : STORED_OFF);
    } catch {
      // [라이브러리]: 저장소를 막은 브라우저에서는 localStorage가 예외를 던져요. 이때는 이번 접속에서만 바뀌어요.
    }
    notifyListeners.forEach((listener) => listener());
    return isEnabled;
  },
};

export function notifyIfHidden(title: string, body: string) {
  if (!document.hidden || !notifyStore.get()) return;
  try {
    new Notification(title, { body, icon: NOTIFICATION_ICON_PATH, tag: REPLY_NOTIFICATION_TAG });
  } catch {
    // [라이브러리]: 일부 모바일 브라우저는 new Notification()에서 예외를 던져요. 알림을 못 띄워도 화면 안 알림은 그대로 나와요.
  }
}

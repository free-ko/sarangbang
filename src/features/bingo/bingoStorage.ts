const PENDING_INVITE_KEY = "sarangbang:bingoInvite";
const LAST_ROOM_KEY = "sarangbang:bingoLastRoom";
export const INVITE_QUERY_KEY = "bingo";

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // [정책]: 저장하지 못하면 이번 접속에서 기억하지 못할 뿐이에요.
  }
}

// [정책]: 초대 링크로 들어온 코드는 로그인하는 동안 잃어버리지 않게 이 브라우저에 잠깐 기억해요.
export const pendingInvite = {
  get: () => read(PENDING_INVITE_KEY),
  set: (code: string) => write(PENDING_INVITE_KEY, code.toUpperCase()),
  clear: () => write(PENDING_INVITE_KEY, null),
};

export const lastRoom = {
  get: () => read(LAST_ROOM_KEY),
  set: (roomId: string) => write(LAST_ROOM_KEY, roomId),
  clear: () => write(LAST_ROOM_KEY, null),
};

export const inviteLink = (code: string) => `${window.location.origin}/?${INVITE_QUERY_KEY}=${code}`;

export function takeInviteFromUrl() {
  const url = new URL(window.location.href);
  const code = url.searchParams.get(INVITE_QUERY_KEY);
  if (!code) return;
  pendingInvite.set(code);
  url.searchParams.delete(INVITE_QUERY_KEY);
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

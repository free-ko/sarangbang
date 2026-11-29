// 쓰던 편지 · 답장은 이 브라우저에만 임시로 저장해요 (US-11). 저장소를 못 쓰면 조용히 넘어가요.
const KEY = "sarangbang:drafts";

interface IDrafts { letter?: string; category?: string; replies?: Record<string, string> }

function read(): IDrafts {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as IDrafts;
  } catch {
    return {};
  }
}

function write(d: IDrafts) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    // 저장하지 못해도 쓰는 데는 문제없어요
  }
}

export const drafts = {
  letter: () => read().letter ?? "",
  category: () => read().category,
  reply: (letterId: string) => read().replies?.[letterId] ?? "",
  setLetter(letter: string, category?: string) {
    write({ ...read(), letter, ...(category ? { category } : {}) });
  },
  setCategory(category: string) {
    write({ ...read(), category });
  },
  setReply(letterId: string, text: string) {
    const d = read();
    write({ ...d, replies: { ...d.replies, [letterId]: text } });
  },
  clearLetter() {
    const d = read();
    write({ ...d, letter: "", category: undefined });
  },
  clearReply(letterId: string) {
    const d = read();
    const replies = { ...d.replies };
    delete replies[letterId];
    write({ ...d, replies });
  },
};

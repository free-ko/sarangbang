// [정책]: 쓰던 편지 · 답장은 이 브라우저에만 임시로 저장해요. (US-11)
const DRAFTS_STORAGE_KEY = "sarangbang:drafts";

interface IDrafts {
  letter?: string;
  category?: string;
  replies?: Record<string, string>;
}

function readDrafts(): IDrafts {
  try {
    return JSON.parse(window.localStorage.getItem(DRAFTS_STORAGE_KEY) ?? "{}") as IDrafts;
  } catch {
    return {};
  }
}

function writeDrafts(nextDrafts: IDrafts) {
  try {
    window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(nextDrafts));
  } catch {
    // [라이브러리]: 저장소를 막은 브라우저에서는 localStorage가 예외를 던져요. 저장하지 못해도 쓰는 데는 문제없어서 그냥 넘어가요.
  }
}

export const drafts = {
  letter: () => readDrafts().letter ?? "",
  category: () => readDrafts().category,
  reply: (letterId: string) => readDrafts().replies?.[letterId] ?? "",
  setLetter(letter: string, category?: string) {
    writeDrafts({ ...readDrafts(), letter, ...(category ? { category } : {}) });
  },
  setCategory(category: string) {
    writeDrafts({ ...readDrafts(), category });
  },
  setReply(letterId: string, text: string) {
    const savedDrafts = readDrafts();
    writeDrafts({ ...savedDrafts, replies: { ...savedDrafts.replies, [letterId]: text } });
  },
  clearLetter() {
    const savedDrafts = readDrafts();
    writeDrafts({ ...savedDrafts, letter: "", category: undefined });
  },
  clearReply(letterId: string) {
    const savedDrafts = readDrafts();
    const replies = { ...savedDrafts.replies };
    delete replies[letterId];
    writeDrafts({ ...savedDrafts, replies });
  },
};

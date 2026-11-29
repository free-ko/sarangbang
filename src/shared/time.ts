// [라이브러리]: React Compiler는 컴포넌트 안의 Date.now()를 렌더 중 호출로 보고 막아요. 그래서 이벤트 · 타이머 · 게임 루프에서 부를 시각 · 난수 함수를 여기에 모았어요.

export const nowMs = () => Date.now();
export const perfMs = () => performance.now();
export const random = () => Math.random();
export const toLocalMs = (serverMs: number, serverNow: number) => serverMs - serverNow + Date.now();

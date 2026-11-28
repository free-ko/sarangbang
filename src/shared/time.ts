// 이벤트 · 타이머 · 게임 루프 안에서만 부르는 시각 · 난수 함수예요.
// React Compiler는 컴포넌트 안의 Date.now()를 렌더 중 호출로 보수적으로 판단해서, 여기로 모아 두었어요.

/** 지금 시각 (ms) */
export const nowMs = () => Date.now();
/** 화면이 열린 뒤 흐른 시간 (ms). 간격 계산용이에요 */
export const perfMs = () => performance.now();
export const random = () => Math.random();
/** 서버 시각(ms)을 내 시계 기준으로 바꿔요 */
export const toLocalMs = (serverMs: number, serverNow: number) => serverMs - serverNow + Date.now();

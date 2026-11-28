import { heartHtml } from "@/shared/ui/icons";

// 연습 버전 floaty · burstHearts · say. 짧게 떴다 사라지는 효과라 DOM을 직접 만들어요.

export function floaty(world: HTMLElement, x: number, y: number, html: string, cls = "") {
  const d = document.createElement("div");
  d.className = `floaty ${cls}`;
  d.style.left = `${x}px`;
  d.style.top = `${y}px`;
  d.innerHTML = html;
  world.appendChild(d);
  const done = () => d.remove();
  d.addEventListener("animationend", done);
  window.setTimeout(done, 2000);
}

export function burstHearts(world: HTMLElement, x: number, y: number) {
  (
    [
      [-22, 0, 0],
      [0, -10, 250],
      [22, 0, 500],
      [-8, -4, 750],
    ] as const
  ).forEach(([ox, oy, delay]) => {
    window.setTimeout(() => floaty(world, x + ox, y + oy, heartHtml(18 + Math.round(Math.random() * 6))), delay);
  });
}

const bubbleTimers = new WeakMap<HTMLElement, number>();

/** 캐릭터 머리 위 말풍선 */
export function say(ent: HTMLElement | null, text: string, ms = 2800) {
  const b = ent?.querySelector<HTMLElement>(".bubble");
  if (!b) return;
  b.textContent = text;
  b.hidden = false;
  window.clearTimeout(bubbleTimers.get(b));
  bubbleTimers.set(
    b,
    window.setTimeout(() => {
      b.hidden = true;
    }, ms),
  );
}

/** 고백 · 만남 때 두 사람 사이에 크게 떠오르는 하트 */
export function bigHeart(world: HTMLElement, x: number, y: number) {
  const d = document.createElement("div");
  d.className = "bigheart";
  d.style.left = `${x}px`;
  d.style.top = `${y}px`;
  d.innerHTML =
    '<svg width="64" height="64" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" fill="#E8607A" stroke="#2B2A33" stroke-width="1.4"/></svg>';
  world.appendChild(d);
  const done = () => d.remove();
  d.addEventListener("animationend", done);
  window.setTimeout(done, 2400);
}

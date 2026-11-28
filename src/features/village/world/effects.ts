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

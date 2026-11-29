import type { IPoint } from "@/entities/scene";
import { random } from "@/shared/time";
import { heartHtml } from "@/shared/ui";

const FLOATY_LIFETIME_MS = 2000;
const BIG_HEART_LIFETIME_MS = 2400;
const DEFAULT_SPEECH_MS = 2800;
const BURST_HEART_BASE_PX = 18;
const BURST_HEART_JITTER_PX = 6;
const BURST_PATTERN = [
  { offsetX: -22, offsetY: 0, delayMs: 0 },
  { offsetX: 0, offsetY: -10, delayMs: 250 },
  { offsetX: 22, offsetY: 0, delayMs: 500 },
  { offsetX: -8, offsetY: -4, delayMs: 750 },
] as const;
const BIG_HEART_SVG =
  '<svg width="64" height="64" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" fill="#E8607A" stroke="#2B2A33" stroke-width="1.4"/></svg>';

export interface IFloaty extends IPoint {
  html: string;
  className?: string;
}

export interface ISpeech {
  text: string;
  durationMs?: number;
}

interface IAppendTransientParams extends IPoint {
  world: HTMLElement;
  className: string;
  html: string;
  lifetimeMs: number;
}

function appendTransient({ world, x, y, className, html, lifetimeMs }: IAppendTransientParams) {
  const element = document.createElement("div");
  element.className = className;
  element.style.left = `${x}px`;
  element.style.top = `${y}px`;
  element.innerHTML = html;
  world.appendChild(element);
  const remove = () => element.remove();
  element.addEventListener("animationend", remove);
  window.setTimeout(remove, lifetimeMs);
}

export function floaty(world: HTMLElement, { x, y, html, className = "" }: IFloaty) {
  appendTransient({ world, x, y, html, className: `floaty ${className}`, lifetimeMs: FLOATY_LIFETIME_MS });
}

export function burstHearts(world: HTMLElement, { x, y }: IPoint) {
  BURST_PATTERN.forEach(({ offsetX, offsetY, delayMs }) => {
    window.setTimeout(function popHeart() {
      const size = BURST_HEART_BASE_PX + Math.round(random() * BURST_HEART_JITTER_PX);
      floaty(world, { x: x + offsetX, y: y + offsetY, html: heartHtml(size) });
    }, delayMs);
  });
}

export function bigHeart(world: HTMLElement, { x, y }: IPoint) {
  appendTransient({ world, x, y, html: BIG_HEART_SVG, className: "bigheart", lifetimeMs: BIG_HEART_LIFETIME_MS });
}

const bubbleTimers = new WeakMap<HTMLElement, number>();

export function say(character: HTMLElement | null, { text, durationMs = DEFAULT_SPEECH_MS }: ISpeech) {
  const bubble = character?.querySelector<HTMLElement>(".bubble");
  if (!bubble) return;
  bubble.textContent = text;
  bubble.hidden = false;
  window.clearTimeout(bubbleTimers.get(bubble));
  bubbleTimers.set(
    bubble,
    window.setTimeout(function hideBubble() {
      bubble.hidden = true;
    }, durationMs),
  );
}

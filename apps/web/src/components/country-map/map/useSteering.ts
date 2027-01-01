import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

const KEYS: Record<string, readonly [x: number, y: number]> = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};
/** Pixels from the edge of the window where the mouse pushes the map, and how long it has to rest there. */
const EDGE = 14;
const EDGE_REST_MS = 160;
/** How fast the map picks up speed and stops, per second. */
const GRIP = 11;
const MAX_FRAME = 1 / 20;
const STILL = 0.004;

const isWriting = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest('input, textarea, select, [contenteditable], [role="tab"], [role="radio"]') !== null;
const isCovered = () => document.querySelector('[role="dialog"]') !== null;
/** A map that fills the window has the keys for itself; beside other things, only while it is pointed at or focused. */
function ownsKeys(map: Element | null): boolean {
  if (!map) return false;
  const { width, height } = map.getBoundingClientRect();
  const fillsWindow = width >= window.innerWidth * 0.9 && height >= window.innerHeight * 0.7;
  return fillsWindow || map.matches(':hover') || map.contains(document.activeElement);
}
const hasModifier = ({ ctrlKey, metaKey, altKey }: KeyboardEvent) => ctrlKey || metaKey || altKey;

const sideOf = (at: number, length: number) => (at <= EDGE ? -1 : Number(at >= length - EDGE));

/**
 * Moves the map with WASD, the arrows or the mouse against the edge of the window. `pan` gets how far to go to the
 * right and down, in screen heights.
 */
export function useSteering(
  map: RefObject<Element | null>,
  pan: (right: number, down: number) => void,
  speed = 0.9,
) {
  const onPan = useRef(pan);
  useEffect(() => {
    onPan.current = pan;
  });
  useEffect(() => {
    const held = new Set<string>();
    const edge = { x: 0, y: 0, since: 0 };
    const velocity = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;

    const wanted = (now: number) => {
      const isPushing = (edge.x || edge.y) && now - edge.since >= EDGE_REST_MS;
      let [x, y] = isPushing ? [edge.x, edge.y] : [0, 0];
      held.forEach((code) => {
        x += KEYS[code]![0];
        y += KEYS[code]![1];
      });
      const length = Math.hypot(x, y) || 1;
      return { x: x / length, y: y / length };
    };
    const step = (now: number) => {
      const delta = Math.min(MAX_FRAME, (now - last) / 1000);
      last = now;
      const goal = isCovered() ? { x: 0, y: 0 } : wanted(now);
      const grip = Math.min(1, delta * GRIP);
      velocity.x += (goal.x - velocity.x) * grip;
      velocity.y += (goal.y - velocity.y) * grip;
      const isMoving = Math.hypot(velocity.x, velocity.y) > STILL;
      if (isMoving) onPan.current(velocity.x * speed * delta, velocity.y * speed * delta);
      if (isMoving || held.size || edge.x || edge.y) frame = requestAnimationFrame(step);
      else frame = 0;
    };
    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!KEYS[event.code] || hasModifier(event) || isWriting(event.target)) return;
      if (isCovered() || !ownsKeys(map.current)) return;
      event.preventDefault();
      held.add(event.code);
      start();
    };
    const onKeyUp = ({ code }: KeyboardEvent) => held.delete(code);
    const letGo = () => {
      held.clear();
      Object.assign(edge, { x: 0, y: 0 });
    };
    const onPointerMove = ({ pointerType, clientX, clientY, target, buttons }: PointerEvent) => {
      const isOnMap = pointerType === 'mouse' && !buttons && map.current?.contains(target as Node);
      const x = isOnMap ? sideOf(clientX, window.innerWidth) : 0;
      const y = isOnMap ? sideOf(clientY, window.innerHeight) : 0;
      if (x === edge.x && y === edge.y) return;
      if (!edge.x && !edge.y) edge.since = performance.now();
      Object.assign(edge, { x, y });
      if (x || y) start();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', letGo);
    window.addEventListener('pointermove', onPointerMove);
    document.documentElement.addEventListener('pointerleave', letGo);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', letGo);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', letGo);
    };
  }, [map, speed]);
}

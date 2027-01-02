import { useEffect, useState } from 'react';
import type { Box } from './placement.js';
import type { GuideStep } from './guideStore.js';

/** What each step talks about. */
const TARGETS: Record<GuideStep, string> = {
  country: ".hud-figures[data-kind='country'] button",
  yours: ".hud-figures[data-kind='yours']",
  actions: '.piece-actions, .action-deck',
  end: '.conquest-end-turn',
  done: '.goal-bar',
};
/** A panel the player has opened: the guide waits until they are back at the game. */
const isCovered = () => document.querySelector('[role="dialog"]') !== null;
const LOOK_EVERY_MS = 200;
/** Room for the ring to show whole on something that reaches the edge of the screen. */
const EDGE = 7;

function findTarget(step: GuideStep): Box | null {
  const boxes = [...document.querySelectorAll(TARGETS[step])]
    .map((element) => element.getBoundingClientRect())
    .filter(({ width, height }) => width > 0 && height > 0);
  if (!boxes.length) return null;
  const left = Math.max(EDGE, Math.min(...boxes.map((box) => box.left)));
  const top = Math.max(EDGE, Math.min(...boxes.map((box) => box.top)));
  const right = Math.min(window.innerWidth - EDGE, Math.max(...boxes.map((box) => box.right)));
  const bottom = Math.min(window.innerHeight - EDGE, Math.max(...boxes.map((box) => box.bottom)));
  return { left, top, width: right - left, height: bottom - top };
}

const isSame = (a: Box | null, b: Box | null) =>
  a === b ||
  (!!a && !!b && a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height);

/** Where on the screen the thing the step explains is now, and whether a panel covers it. */
export function useTarget(step: GuideStep | null): { target: Box | null; isHidden: boolean } {
  const [box, setBox] = useState<Box | null>(null);
  const [isHidden, setIsHidden] = useState(false);
  useEffect(() => {
    if (!step) return;
    const look = () => {
      setIsHidden(isCovered());
      setBox((known) => {
        const found = findTarget(step);
        return isSame(known, found) ? known : found;
      });
    };
    look();
    const timer = setInterval(look, LOOK_EVERY_MS);
    window.addEventListener('resize', look);
    return () => {
      clearInterval(timer);
      window.removeEventListener('resize', look);
    };
  }, [step]);
  return { target: box, isHidden };
}

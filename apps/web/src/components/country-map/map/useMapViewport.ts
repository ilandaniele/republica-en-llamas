import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { WORLD_BOUNDS } from '../atlas/atlas.js';
import { useSteering } from './useSteering.js';
import { prefersReducedMotion } from '../../../lib/reducedMotion.js';

export interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Box = [number, number, number, number];

const ZOOM_MS = 260;
const DRAG_THRESHOLD_PX = 6;
const MAX_ZOOM = 7;
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;

/** The shape of the home view, and how wide the screen is for its height. */
export interface Frame {
  width: number;
  height: number;
  aspect: number;
}

/** The view that has the whole world on screen, whichever side is short of room. */
function widestView({ width, height, aspect }: Frame): number {
  const { width: w, height: h } = WORLD_BOUNDS;
  const shape = width / height;
  return aspect >= shape ? shape * Math.max(h, w / aspect) : Math.max(w, h * aspect);
}

const within = (centre: number, start: number, length: number, seen: number) => {
  const margin = Math.min(seen, length) / 2;
  return Math.min(start + length - margin, Math.max(start + margin, centre));
};

/** Keeps a view on the world: no closer than the zoom allows and never past its edges. */
export function clampView(view: View, frame: Frame): View {
  const { width, height, aspect } = frame;
  const w = Math.min(widestView(frame), Math.max(width / MAX_ZOOM, view.w));
  const h = (w * height) / width;
  const cx = within(view.x + view.w / 2, WORLD_BOUNDS.x, WORLD_BOUNDS.width, Math.max(w, h * aspect));
  const cy = within(view.y + view.h / 2, WORLD_BOUNDS.y, WORLD_BOUNDS.height, Math.max(h, w / aspect));
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

/** View that frames a bounding box with some margin, keeping the map's aspect ratio. */
export function viewForBox([bx, by, bw, bh]: Box, frame: Frame): View {
  const aspect = frame.width / frame.height;
  const w = bw / bh > aspect ? bw * 1.6 : bh * 1.6 * aspect;
  const h = w / aspect;
  return clampView({ x: bx + bw / 2 - w / 2, y: by + bh / 2 - h / 2, w, h }, frame);
}

export function zoomView(view: View, factor: number, cx: number, cy: number, frame: Frame): View {
  const w = clampView({ ...view, w: view.w / factor }, frame).w;
  const by = view.w / w;
  return clampView({ x: cx - (cx - view.x) / by, y: cy - (cy - view.y) / by, w, h: view.h / by }, frame);
}

interface Gesture {
  moved: number;
  pinch: number | null;
}

/** Pan with drag, zoom with wheel or pinch, and animated zoom-to-province for the conquest map. */
export function useMapViewport(width: number, height: number) {
  const full: View = { x: 0, y: 0, w: width, h: height };
  const [view, setView] = useState<View>(full);
  const viewRef = useRef(view);
  const [screen, setScreen] = useState({ width, height });
  const svgRef = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<Gesture>({ moved: 0, pinch: null });
  const frame = useRef(0);
  /** Where the view is heading, and where it goes back to after a visit. */
  const destination = useRef(view);
  const visitedFrom = useRef<View | null>(null);

  const apply = useCallback((next: View) => {
    viewRef.current = next;
    setView(next);
  }, []);

  /** The player moved the map themselves: the view stays where they leave it. */
  const takeOver = (next: View) => {
    destination.current = next;
    visitedFrom.current = null;
    apply(next);
  };

  const frameNow = (): Frame => {
    const rect = svgRef.current?.getBoundingClientRect();
    return { width, height, aspect: rect?.height ? rect.width / rect.height : width / height };
  };

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry!.contentRect;
      if (w && h) setScreen({ width: w, height: h });
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  const scale = () => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return 1;
    return Math.min(rect.width / viewRef.current.w, rect.height / viewRef.current.h);
  };

  const toMap = (clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    const current = viewRef.current;
    if (!rect || !rect.width) return { x: current.x + current.w / 2, y: current.y + current.h / 2 };
    const s = scale();
    const offsetX = (rect.width - current.w * s) / 2;
    const offsetY = (rect.height - current.h * s) / 2;
    return {
      x: current.x + (clientX - rect.left - offsetX) / s,
      y: current.y + (clientY - rect.top - offsetY) / s,
    };
  };

  const animateTo = useCallback(
    (target: View) => {
      cancelAnimationFrame(frame.current);
      destination.current = target;
      const from = viewRef.current;
      if (prefersReducedMotion()) return apply(target);
      const started = performance.now();
      const step = (now: number) => {
        const t = easeOutQuart(Math.min(1, (now - started) / ZOOM_MS));
        apply({
          x: from.x + (target.x - from.x) * t,
          y: from.y + (target.y - from.y) * t,
          w: from.w + (target.w - from.w) * t,
          h: from.h + (target.h - from.h) * t,
        });
        if (t < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [apply],
  );

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      cancelAnimationFrame(frame.current);
      const point = toMap(event.clientX, event.clientY);
      takeOver(zoomView(viewRef.current, event.deltaY < 0 ? 1.2 : 1 / 1.2, point.x, point.y, frameNow()));
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  });

  useSteering(svgRef, (right, down) => {
    cancelAnimationFrame(frame.current);
    const { x, y, ...size } = viewRef.current;
    takeOver(clampView({ ...size, x: x + right * size.h, y: y + down * size.h }, frameNow()));
  });

  const onPointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    cancelAnimationFrame(frame.current);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 1) gesture.current = { moved: 0, pinch: null };
  };

  const onPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const [a, b] = [...pointers.current.values()];
    if (b && a) {
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const middle = toMap((a.x + b.x) / 2, (a.y + b.y) / 2);
      if (gesture.current.pinch) {
        takeOver(zoomView(viewRef.current, distance / gesture.current.pinch, middle.x, middle.y, frameNow()));
      }
      gesture.current = { moved: DRAG_THRESHOLD_PX, pinch: distance };
      return;
    }
    const dx = event.clientX - previous.x;
    const dy = event.clientY - previous.y;
    gesture.current.moved += Math.abs(dx) + Math.abs(dy);
    if (gesture.current.moved < DRAG_THRESHOLD_PX) return;
    if (!event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    const s = scale();
    const current = viewRef.current;
    takeOver(clampView({ ...current, x: current.x - dx / s, y: current.y - dy / s }, frameNow()));
  };

  const onPointerEnd = (event: ReactPointerEvent<SVGSVGElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) gesture.current.pinch = null;
  };

  const wasGesture = useCallback(() => gesture.current.moved >= DRAG_THRESHOLD_PX, []);

  const flyTo = (target: View) => {
    visitedFrom.current = null;
    animateTo(target);
  };

  const zoomBy = (factor: number) =>
    flyTo(
      zoomView(
        viewRef.current,
        factor,
        viewRef.current.x + viewRef.current.w / 2,
        viewRef.current.y + viewRef.current.h / 2,
        frameNow(),
      ),
    );

  return {
    view,
    /** Map units under each pixel of the screen. */
    unitsPerPixel: Math.max(view.w / screen.width, view.h / screen.height),
    svgRef,
    /** True when the last pointer interaction was a drag or pinch, so it should not select a province. */
    wasGesture,
    zoomTo: (box: Box) => flyTo(viewForBox(box, frameNow())),
    /** Frames a box until `leave`, which returns to the previous view unless the player moved the map. */
    visit: (box: Box) => {
      visitedFrom.current ??= destination.current;
      animateTo(viewForBox(box, frameNow()));
    },
    leave: () => {
      if (visitedFrom.current) flyTo(visitedFrom.current);
    },
    zoomIn: () => zoomBy(1.5),
    zoomOut: () => zoomBy(1 / 1.5),
    reset: () => flyTo(full),
    showWorld: () => {
      const { x, y, width: w, height: h } = WORLD_BOUNDS;
      flyTo(clampView({ x, y, w: Math.max(w, h) * 2, h }, frameNow()));
    },
    handlers: { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd },
  };
}

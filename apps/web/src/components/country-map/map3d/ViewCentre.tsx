import { useEffect } from 'react';
import type { RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import type { PerspectiveCamera } from 'three';

/** Panels lie over the map: the camera frames the part they leave free, and the rest shows what is around it. */
export function ViewCentre({ free }: { free: RefObject<HTMLElement | null> }) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const { width, height } = useThree((state) => state.size);
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const area = free.current;
    if (!area) return;
    const frame = () => {
      const all = canvas.getBoundingClientRect();
      const seen = area.getBoundingClientRect();
      if (!seen.height) return;
      const framed = { width: (width / height) * seen.height, height: seen.height };
      const left = seen.x + (seen.width - framed.width) / 2;
      camera.setViewOffset(framed.width, framed.height, all.x - left, all.y - seen.y, width, height);
      invalidate();
    };
    const observer = new ResizeObserver(frame);
    observer.observe(area);
    return () => {
      observer.disconnect();
      camera.clearViewOffset();
    };
  }, [camera, canvas, free, width, height, invalidate]);
  return null;
}

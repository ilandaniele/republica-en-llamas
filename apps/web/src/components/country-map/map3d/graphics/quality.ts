import type { WebGLRenderer } from 'three';
import { hasFinePointer } from '../pointer.js';

/** `high` adds screen effects, reflections and grass; `light` keeps the same scene within reach of a phone. */
export type Quality = 'high' | 'light';

const STORAGE = 'conquest.graphics.v1';
/** Fewer than these processor cores and the graphics card is not up to it either. */
const MIN_CORES = 4;

/** The session's storage, or nothing where the browser has it blocked. */
function sessionStore(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

const isKnown = (value: string | null): value is Quality => value === 'high' || value === 'light';

/** Browsers without a graphics card draw with the processor, one of these. */
const SOFTWARE = /swiftshader|llvmpipe|software|basic render/i;

const software = new WeakMap<WebGLRenderer, boolean>();

/** Asked once for each renderer: the answer waits for the graphics card to finish all its work. */
function isSoftware(gl: WebGLRenderer): boolean {
  const known = software.get(gl);
  if (known !== undefined) return known;
  const context = gl.getContext();
  const info = context.getExtension('WEBGL_debug_renderer_info');
  const answer = info !== null && SOFTWARE.test(String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)));
  software.set(gl, answer);
  return answer;
}

export function initialQuality(gl: WebGLRenderer): Quality {
  const saved = sessionStore()?.getItem(STORAGE) ?? null;
  if (isKnown(saved)) return saved;
  if (isSoftware(gl)) return 'light';
  return hasFinePointer() && (navigator.hardwareConcurrency ?? MIN_CORES) >= MIN_CORES ? 'high' : 'light';
}

/** What the machine could not keep up with is not tried again until the browser is closed. */
export function rememberQuality(quality: Quality) {
  sessionStore()?.setItem(STORAGE, quality);
}

/** Dense screens draw no finer than this: light and effects cost by the pixel. */
export const MAX_PIXEL_RATIO: Record<Quality, number> = { high: 1.5, light: 2 };

/** Under some 22 frames a second for this many frames in a row of movement is too slow to enjoy. */
const SLOW_FRAME = 0.045;
const SLOW_RUN = 40;
/** A pause this long means the player held still, not that the frame took that long. */
const PAUSE = 0.4;

/** Tells when frames have been slow for long enough that it is no passing hiccup. */
export class SlowFrames {
  private count = 0;
  private seconds = 0;

  constructor(
    private readonly slowFrame = SLOW_FRAME,
    private readonly run = SLOW_RUN,
  ) {}

  /** Starts over: the player let go of the map. */
  rest() {
    this.count = 0;
    this.seconds = 0;
  }

  add(delta: number): boolean {
    if (delta > PAUSE) return false;
    this.count++;
    this.seconds += delta;
    if (this.count < this.run) return false;
    const isSlow = this.seconds / this.count > this.slowFrame;
    this.rest();
    return isSlow;
  }
}

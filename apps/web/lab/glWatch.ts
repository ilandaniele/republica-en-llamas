/** What the page asks of the graphics card, counted from outside the game. */
export interface GlCount {
  /** Frames in which something was drawn. */
  frames: number;
  draws: number;
  triangles: number;
  contexts: number;
  /** Things still held by contexts that are alive. */
  held: { buffers: number; textures: number; programs: number; framebuffers: number };
  /** Graphics card time of each drawn frame, in ms. */
  gpuMs: number[];
  /** Processor time of each drawn frame, in ms. */
  cpuMs: number[];
}

type Kind = keyof GlCount['held'];
const KINDS: Record<Kind, string> = {
  buffers: 'Buffer',
  textures: 'Texture',
  programs: 'Program',
  framebuffers: 'Framebuffer',
};
const TRIANGLES = 4;

const contexts = new Set<WebGL2RenderingContext>();
const held: Record<Kind, Map<WebGL2RenderingContext, Set<unknown>>> = {
  buffers: new Map(),
  textures: new Map(),
  programs: new Map(),
  framebuffers: new Map(),
};
const totals = { frames: 0, draws: 0, triangles: 0, gpuMs: [] as number[], cpuMs: [] as number[] };

type Method = (this: WebGL2RenderingContext, ...args: never[]) => unknown;

/** Calls `before` with the same arguments each time the page calls a method of WebGL. */
function spy(name: string, after: (gl: WebGL2RenderingContext, args: number[], result: unknown) => void) {
  const methods = WebGL2RenderingContext.prototype as unknown as Record<string, Method>;
  const original = methods[name]!;
  methods[name] = function (...args) {
    const result = original.apply(this, args);
    after(this, args as unknown as number[], result);
    return result;
  };
}

function watchDraws() {
  const count = (mode: number, points: number, copies = 1) => {
    totals.draws++;
    if (mode === TRIANGLES) totals.triangles += (points / 3) * copies;
  };
  spy('drawElements', (_gl, [mode, points]) => count(mode!, points!));
  spy('drawArrays', (_gl, [mode, , points]) => count(mode!, points!));
  spy('drawElementsInstanced', (_gl, [mode, points, , , copies]) => count(mode!, points!, copies));
  spy('drawArraysInstanced', (_gl, [mode, , points, copies]) => count(mode!, points!, copies));
}

function watchMemory() {
  for (const [kind, name] of Object.entries(KINDS) as [Kind, string][]) {
    const live = (gl: WebGL2RenderingContext) => {
      if (!held[kind].has(gl)) held[kind].set(gl, new Set());
      return held[kind].get(gl)!;
    };
    spy(`create${name}`, (gl, _args, made) => live(gl).add(made));
    spy(`delete${name}`, (gl, [gone]) => live(gl).delete(gone));
  }
  const canvas = HTMLCanvasElement.prototype as unknown as { getContext: (...args: unknown[]) => unknown };
  const open = canvas.getContext;
  canvas.getContext = function (...args) {
    const context = open.apply(this, args);
    if (context instanceof WebGL2RenderingContext) contexts.add(context);
    return context;
  };
}

const live = () => [...contexts].filter((gl) => !gl.isContextLost());

interface Timer {
  gl: WebGL2RenderingContext;
  query: WebGLQuery;
}
const pending: Timer[] = [];
const ELAPSED = 0x88bf;

/** Opens a stopwatch on the graphics card; only one context draws at a time. */
function startTimer(): Timer | null {
  const gl = live().at(-1);
  if (!gl?.getExtension('EXT_disjoint_timer_query_webgl2')) return null;
  const query = gl.createQuery()!;
  gl.beginQuery(ELAPSED, query);
  return { gl, query };
}

function collectTimers() {
  while (pending.length) {
    const { gl, query } = pending[0]!;
    if (!gl.isContextLost() && !gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) return;
    pending.shift();
    if (gl.isContextLost()) continue;
    totals.gpuMs.push((gl.getQueryParameter(query, gl.QUERY_RESULT) as number) / 1e6);
    gl.deleteQuery(query);
  }
}

function watchFrames() {
  const next = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (work) =>
    next((time) => {
      collectTimers();
      const drawn = totals.draws;
      const timer = startTimer();
      const start = performance.now();
      work(time);
      const spent = performance.now() - start;
      if (timer) timer.gl.endQuery(ELAPSED);
      if (totals.draws === drawn) {
        if (timer) timer.gl.deleteQuery(timer.query);
        return;
      }
      totals.frames++;
      totals.cpuMs.push(spent);
      if (timer) pending.push(timer);
    });
}

/** Must run before the game opens its first canvas. */
export function watchGl() {
  watchDraws();
  watchMemory();
  watchFrames();
}

export function glCount(): GlCount {
  const alive = live();
  const sizeOf = (kind: Kind) => alive.reduce((sum, gl) => sum + (held[kind].get(gl)?.size ?? 0), 0);
  return {
    ...totals,
    contexts: alive.length,
    held: {
      buffers: sizeOf('buffers'),
      textures: sizeOf('textures'),
      programs: sizeOf('programs'),
      framebuffers: sizeOf('framebuffers'),
    },
  };
}

export function resetCount() {
  Object.assign(totals, { frames: 0, draws: 0, triangles: 0, gpuMs: [], cpuMs: [] });
}

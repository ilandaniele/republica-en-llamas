import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import type { Page } from '@playwright/test';
import { createServer } from 'vite';
import { percentile, round } from '../../../packages/game-engine/lab/scenario.js';
import type { Check, Options, Row } from '../../../packages/game-engine/lab/scenario.js';
import { report } from '../../../packages/game-engine/lab/report.js';

const PORT = 5198;
const SIZES = [16, 64, 128];
const ENTERINGS = 4;
/** What a frame may cost on the graphics card that most players have, at 60 frames a second. */
const FRAME_MS = 16.7;

const weak = !process.argv.includes('--strong');
const budget = Number(process.argv.find((arg) => arg.startsWith('--budget='))?.split('=')[1] ?? FRAME_MS);

async function open(page: Page, options: Options, quality = 'high') {
  const asked = new URLSearchParams({ ...options, quality } as never);
  await page.goto(`http://localhost:${PORT}/lab/?${asked}`);
  await settle(page);
}

/** The map is on the screen and nothing is still arriving. */
async function settle(page: Page) {
  await page.locator('.conquest-map-3d[data-ready=true]').waitFor({ timeout: 45_000 });
  await page.waitForTimeout(4000);
}

const count = (page: Page) => page.evaluate(() => window.lab.count());

async function measureCrowd(
  page: Page,
  units: number,
): Promise<{ row: Row; march: MarchReport; gpu: number }> {
  await open(page, { units });
  const march = await page.evaluate(() => {
    window.lab.resetCount();
    const following = window.lab.followMarch();
    window.lab.march();
    return following;
  });
  await page.waitForTimeout(300);
  const { gpuMs, cpuMs, draws, triangles, frames } = await count(page);
  const gpu = round(percentile(gpuMs, 0.5));
  return {
    march,
    gpu,
    row: {
      units,
      walkers: march.walkers,
      frames,
      'GPU ms (median)': gpu,
      'GPU ms (p95)': round(percentile(gpuMs, 0.95)),
      'CPU ms (median)': round(percentile(cpuMs, 0.5)),
      'CPU ms (p95)': round(percentile(cpuMs, 0.95)),
      draws: Math.round(draws / frames),
      'thousand triangles': Math.round(triangles / frames / 1000),
      repeated: march.repeated,
    },
  };
}

type MarchReport = Awaited<ReturnType<Window['lab']['followMarch']>>;

/** Frames drawn in four seconds with nothing happening; only the slow clock of the sky may ask for some. */
async function idleFrames(page: Page): Promise<number> {
  await page.evaluate(() => window.lab.resetCount());
  await page.waitForTimeout(4000);
  return (await count(page)).frames / 4;
}

async function enterAgain(page: Page): Promise<Row[]> {
  const rows: Row[] = [];
  for (let time = 1; time <= ENTERINGS; time++) {
    const { contexts, held } = await count(page);
    rows.push({ entering: time, contexts, ...held });
    await page.evaluate(() => window.lab.open(false));
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.lab.open(true));
    await settle(page);
  }
  return rows;
}

async function judge(page: Page): Promise<number> {
  const crowds = [];
  for (const units of SIZES) crowds.push(await measureCrowd(page, units));
  const idle = await idleFrames(page);
  const marches = crowds.map(({ march }) => march);
  const typical = crowds[1]!;
  const failed = report(
    'crowd on the map',
    crowds.map(({ row }) => row),
    [
      {
        rule: `a frame with ${SIZES[1]} armies marching fits in ${budget} ms of graphics card`,
        ok: typical.gpu <= budget,
        detail: `${typical.gpu} ms`,
      },
      {
        rule: 'every piece that is on its way moves in every frame',
        ok: marches.every(({ repeated, frames }) => repeated <= frames * 0.02),
        detail: marches.map(({ repeated }) => repeated).join(', '),
      },
      {
        rule: 'no piece covers more than a quarter of its way in one frame',
        ok: marches.every(({ worstJump }) => worstJump < 0.25),
        detail: marches.map(({ worstJump }) => `${round(worstJump * 100)} %`).join(', '),
      },
      { rule: 'a still map draws at most 21 frames a second', ok: idle <= 21, detail: `${round(idle)}` },
    ] satisfies Check[],
  );

  await open(page, { units: 32 });
  const rows = await enterAgain(page);
  const [second, last] = [rows[1]!, rows.at(-1)!];
  return (
    failed +
    report('leaving and coming back', rows, [
      {
        rule: 'only one map lives at a time',
        ok: rows.every(({ contexts }) => contexts === 1),
      },
      {
        rule: 'coming back holds no more memory than the time before',
        ok: (['buffers', 'textures', 'programs', 'framebuffers'] as const).every(
          (kind) => Number(last[kind]) <= Number(second[kind]) * 1.02,
        ),
      },
    ])
  );
}

// Tailwind looks for its settings from the folder the process is in.
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const server = await createServer({
  logLevel: 'error',
  server: { port: PORT, strictPort: true, hmr: false, watch: null },
});
await server.listen();
const browser = await chromium.launch({
  args: [
    '--use-angle=d3d11',
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    weak ? '--force_low_power_gpu' : '--force_high_performance_gpu',
  ],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.25 });
  page.on('pageerror', (error) => process.stdout.write(`page error: ${error.message}\n`));
  process.exitCode = (await judge(page)) ? 1 : 0;
} finally {
  await browser.close();
  await server.close();
}

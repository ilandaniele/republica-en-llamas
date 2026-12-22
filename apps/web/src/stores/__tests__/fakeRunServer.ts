import { runModeOf } from '@republica/game-engine';
import type { ClassicSave, RunMode } from '@republica/game-engine';
import { createFakeSaveServer } from '../../lib/cloudSave/__tests__/fakeSaveServer.js';

const paramsOf = (path: string) => new URLSearchParams(path.split('?')[1]);

/** The Worker's run endpoint: a slot per mode, each one like the endpoint of a single save. */
export function createFakeRunServer() {
  const slots = { classic: createFakeSaveServer('classic-'), career: createFakeSaveServer('career-') };
  const all = Object.values(slots);
  return {
    ...slots,
    setOffline(isOffline: boolean) {
      for (const slot of all) slot.isOffline = isOffline;
    },
    apiGet: (path: string) => slots[paramsOf(path).get('mode') as RunMode].apiGet(),
    apiSend: (path: string, body: unknown) =>
      slots[runModeOf((body as { save: ClassicSave }).save.config)].apiSend(path, body),
    apiDelete(path: string) {
      const revision = paramsOf(path).get('revision');
      return (all.find(({ slot }) => slot?.revision === revision) ?? slots.classic).apiDelete(path);
    },
  };
}

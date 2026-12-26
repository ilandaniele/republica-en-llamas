import { registerAccountSaves } from '../lib/cloudSave/accountSaves.js';

registerAccountSaves(async () => {
  const { flushConquestCloud, leaveConquestCloud } = await import('../features/conquest/cloud/cloudSync.js');
  return { flush: flushConquestCloud, leave: leaveConquestCloud };
});

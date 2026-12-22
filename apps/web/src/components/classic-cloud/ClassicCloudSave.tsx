import { useCloudConnection } from '../../hooks/useCloudConnection.js';
import { connectClassicCloud, useRunConflict } from '../../stores/classicCloud.js';
import { RunConflictDialog } from './RunConflictDialog.js';

/** Keeps the classic and career runs saved in the signed-in account, whatever screen is open. */
export function ClassicCloudSave() {
  useCloudConnection(connectClassicCloud);
  const pending = useRunConflict();
  return pending && <RunConflictDialog key={pending.mode} {...pending} />;
}

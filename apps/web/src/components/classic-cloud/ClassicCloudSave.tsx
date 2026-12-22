import { useCloudConnection } from '../../hooks/useCloudConnection.js';
import { connectClassicCloud, useClassicCloudStore } from '../../stores/classicCloud.js';
import { RunConflictDialog } from './RunConflictDialog.js';

/** Keeps the classic run saved in the signed-in account, whatever screen is open. */
export function ClassicCloudSave() {
  useCloudConnection(connectClassicCloud);
  const conflict = useClassicCloudStore((s) => s.conflict);
  return conflict && <RunConflictDialog conflict={conflict} />;
}

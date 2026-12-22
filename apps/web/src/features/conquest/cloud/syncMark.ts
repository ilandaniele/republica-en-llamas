import { createSyncMark } from '../../../lib/cloudSave/syncMark.js';

export const SYNC_MARK_KEY = 'conquest.cloud.v1';

export const conquestMark = createSyncMark(SYNC_MARK_KEY);

export const { markLocalChange } = conquestMark;

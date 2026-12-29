import * as matchers from '@testing-library/jest-dom/matchers';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, expect } from 'vitest';
import { initI18n } from '../lib/i18n.js';

expect.extend(matchers);
/** Lazy panels take their time when every test file runs at once. */
configure({ asyncUtilTimeout: 5000 });
await initI18n();
afterEach(cleanup);

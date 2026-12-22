import * as matchers from '@testing-library/jest-dom/matchers';
import { cleanup } from '@testing-library/react';
import { afterEach, expect } from 'vitest';
import { initI18n } from '../lib/i18n.js';

expect.extend(matchers);
await initI18n();
afterEach(cleanup);

import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import failOnConsole from 'vitest-fail-on-console';

failOnConsole({ shouldFailOnWarn: true });

afterEach(() => {
    vi.unstubAllGlobals();
    cleanup();
    vi.restoreAllMocks();
});

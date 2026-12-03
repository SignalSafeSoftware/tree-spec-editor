import { defineConfig } from '@playwright/test';
export default defineConfig({
    testDir: '.',
    testMatch: '*.spec.ts',
    workers: 1,
    timeout: 30000,
    use: { baseURL: 'http://127.0.0.1:4214' },
    webServer: {
        command: 'npm run preview',
        url: 'http://127.0.0.1:4214',
        reuseExistingServer: !process.env.CI,
    },
});

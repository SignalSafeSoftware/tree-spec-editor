import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const state = vi.hoisted(() => ({ files: new Map(), missing: new Set() }));
vi.mock('node:fs', () => ({
    readFileSync: (file) => {
        if (!state.files.has(String(file))) throw new Error(`Unexpected fixture: ${file}`);
        return state.files.get(String(file));
    },
    existsSync: (file) => !state.missing.has(String(file)),
}));
const root = resolve(import.meta.dirname, '../showcase');
const run = () => import('../showcase/check-build.mjs');
beforeEach(() => {
    vi.resetModules();
    state.files.clear();
    state.missing.clear();
    state.files.set(resolve(root, '../package.json'), JSON.stringify({ dependencies: {} }));
    state.files.set(resolve(root, 'package.json'), JSON.stringify({ private: true }));
    state.files.set(resolve(root, 'dist/index.html'), '<script src="./assets/app.js"></script><link href="./assets/app.css">');
    for (const file of ['jsoneditor.min.js', 'jsoneditor.min.css', 'img/jsoneditor-icons.svg']) {
        state.files.set(resolve(root, 'public/jsoneditor', file), Buffer.from(file));
        state.files.set(resolve(root, 'node_modules/jsoneditor/dist', file), Buffer.from(file));
    }
});
describe('gallery build and audited vendor guard', () => {
    it('accepts relative assets and exact audited vendor bytes', async () => {
        const log = vi.spyOn(console, 'log').mockImplementation(() => {});
        try {
            await run();
            expect(log).toHaveBeenCalledOnce();
            expect(log).toHaveBeenCalledWith('TreeSpec editor Page assets verified');
        } finally {
            log.mockRestore();
        }
    });
    it.each(['public', 'host-dependency', 'absolute', 'remote', 'missing', 'vendor', 'missing-vendor'])(
        'rejects %s build inputs', async (failure) => {
            if (failure === 'public') state.files.set(resolve(root, 'package.json'), JSON.stringify({ private: false }));
            if (failure === 'host-dependency') state.files.set(resolve(root, '../package.json'), JSON.stringify({ devDependencies: { '@signalsafe/learning-react': '1.0.0' } }));
            if (failure === 'absolute') state.files.set(resolve(root, 'dist/index.html'), '<script src="/assets/app.js"></script>');
            if (failure === 'remote') state.files.set(resolve(root, 'dist/index.html'), '<script src="https://example.test/app.js"></script>');
            if (failure === 'missing') state.missing.add(resolve(root, 'dist/assets/app.js'));
            if (failure === 'vendor') state.files.set(resolve(root, 'public/jsoneditor/jsoneditor.min.js'), Buffer.from('modified'));
            if (failure === 'missing-vendor') state.missing.add(resolve(root, 'dist/jsoneditor/jsoneditor.min.css'));
            await expect(run()).rejects.toThrow();
        },
    );
});

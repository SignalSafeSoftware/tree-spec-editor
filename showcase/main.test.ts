import { describe, expect, it, vi } from 'vitest';
const state = vi.hoisted(() => ({ render: vi.fn(), create: vi.fn() }));
vi.mock('react-dom/client', () => ({ createRoot: state.create }));
vi.mock('./App', () => ({ App: () => null }));
import configuration from './vite.config';
describe('gallery entry and production configuration', () => {
    it('keeps relative built assets and a deduplicated React host', () => {
        expect(configuration.base).toBe('./');
        expect(configuration.resolve?.dedupe).toEqual(['react', 'react-dom']);
        expect(configuration.build?.outDir).toBe('dist');
    });
    it('mounts at the host root and rejects a missing root', async () => {
        const element = {};
        vi.stubGlobal('document', { getElementById: () => element });
        state.create.mockReturnValue({ render: state.render });
        await import('./main');
        expect(state.create).toHaveBeenCalledWith(element);
        expect(state.render).toHaveBeenCalledOnce();
        vi.resetModules();
        vi.stubGlobal('document', { getElementById: () => null });
        await expect(import('./main')).rejects.toThrow('Missing editor root');
        vi.unstubAllGlobals();
    });
});

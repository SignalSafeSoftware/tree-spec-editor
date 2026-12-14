import { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestRenderer, act } from '../tests/reactTestRenderer';
// Vitest replaces CSS modules with empty values; keep URL semantics explicit.
vi.mock('./node_modules/bootswatch/dist/sandstone/bootstrap.min.css?url', () => ({ default: '/sandstone.css' }));
vi.mock('./node_modules/bootswatch/dist/darkly/bootstrap.min.css?url', () => ({ default: '/darkly.css' }));
vi.mock('./node_modules/bootswatch/dist/slate/bootstrap.min.css?url', () => ({ default: '' }));
vi.mock('bootstrap/dist/css/bootstrap.min.css?url', () => ({ default: '/bootstrap.css' }));
import { useShowcaseTheme } from './useShowcaseTheme';

afterEach(() => vi.unstubAllGlobals());
describe('demonstration theme lifecycle', () => {
    it('rejects a theme whose bundled URL is unavailable before inserting an invalid stylesheet', () => {
        const insertBefore = vi.fn();
        vi.stubGlobal('document', {
            documentElement: { dataset: {}, style: { colorScheme: '' } },
            createElement: () => ({ dataset: {}, remove: vi.fn() }),
            head: { insertBefore, querySelector: () => null },
        });
        let current: ReturnType<typeof useShowcaseTheme>;
        function Probe() { current = useShowcaseTheme(); return null; }
        let renderer: ReturnType<typeof TestRenderer.create>;
        act(() => { renderer = TestRenderer.create(createElement(Probe)); });
        const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
        try {
            expect(() => act(() => current!.site.onThemeChange('Slate'))).toThrow('Missing bundled workspace theme: Slate');
            expect(insertBefore).toHaveBeenCalledOnce();
        } finally {
            errors.mockRestore();
            act(() => renderer!.unmount());
        }
    });
    it.each([undefined, 'previous', ''])('restores host theme %s after preferences and load recovery', (previous) => {
        const dataset: DOMStringMap = {};
        if (previous !== undefined) dataset.bsTheme = previous;
        const root = { dataset, style: { colorScheme: 'original' } };
        const links: Array<{ rel: string; href: string; dataset: Record<string, string>; onload: (() => void) | null; onerror: (() => void) | null; remove: ReturnType<typeof vi.fn> }> = [];
        vi.stubGlobal('document', {
            documentElement: root,
            createElement: () => {
                const link = { rel: '', href: '', dataset: {}, onload: null, onerror: null, remove: vi.fn() };
                links.push(link);
                return link;
            },
            head: { insertBefore: vi.fn(), querySelector: () => null },
        });
        let current: ReturnType<typeof useShowcaseTheme>;
        function Probe() { current = useShowcaseTheme(); return null; }
        let renderer: ReturnType<typeof TestRenderer.create>;
        act(() => { renderer = TestRenderer.create(createElement(Probe)); });
        expect(current!.ready).toBe(false);
        expect(links[0]!.href).toContain('sandstone');
        act(() => links[0]!.onload!());
        expect(current!.ready).toBe(true);
        act(() => current!.site.onThemeChange('Bootstrap'));
        expect(links[1]!.href).toContain('bootstrap');
        act(() => links[1]!.onerror!());
        expect(current!.error).toContain('could not be loaded');
        act(() => current!.site.onThemeChange('Darkly'));
        act(() => links[2]!.onload!());
        expect(current!.error).toBe('');
        expect(links[0]!.remove).toHaveBeenCalled();
        act(() => current!.site.onThemeChange('not-a-theme'));
        expect(links).toHaveLength(3);
        expect(root.dataset.bsTheme).toBe('light');
        act(() => current!.site.onModeChange('dark'));
        expect(root.dataset.bsTheme).toBe('dark');
        expect(root.style.colorScheme).toBe(current!.colorScheme);
        act(() => renderer!.unmount());
        expect(links[2]!.remove).toHaveBeenCalled();
        expect(links[2]!.onload).toBeNull();
        expect(root.style.colorScheme).toBe('original');
        expect(root.dataset.bsTheme).toBe(previous);
        expect(Object.hasOwn(root.dataset, 'bsTheme')).toBe(previous !== undefined);
    });
});

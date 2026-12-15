// @vitest-environment jsdom
import { version } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, renderHook } from '@testing-library/react';
vi.mock('./node_modules/bootswatch/dist/sandstone/bootstrap.min.css?url', () => ({
    default: '/sandstone.css',
}));
vi.mock('./node_modules/bootswatch/dist/darkly/bootstrap.min.css?url', () => ({
    default: '/darkly.css',
}));
vi.mock('./node_modules/bootswatch/dist/slate/bootstrap.min.css?url', () => ({ default: '' }));
vi.mock('bootstrap/dist/css/bootstrap.min.css?url', () => ({ default: '/bootstrap.css' }));
import { useShowcaseTheme } from './useShowcaseTheme';
afterEach(() => {
    document.head.querySelectorAll('link[data-workspace-theme]').forEach((link) => link.remove());
});
function currentStylesheet() {
    const link = document.head.querySelector('link[data-workspace-theme]');
    if (!(link instanceof HTMLLinkElement)) throw new Error('Missing showcase stylesheet');
    return link;
}
describe('demonstration theme lifecycle', () => {
    it('rejects a theme whose bundled URL is unavailable before inserting an invalid stylesheet', () => {
        const { result } = renderHook(useShowcaseTheme);
        const original = currentStylesheet();
        const insert = vi.spyOn(document.head, 'insertBefore');
        const reported = vi.spyOn(console, 'error').mockImplementation(() => {});
        const expectedFailure = (event: ErrorEvent) => {
            expect(event.error).toBeInstanceOf(Error);
            expect(event.error.message).toBe('Missing bundled workspace theme: Slate');
            event.preventDefault();
        };
        window.addEventListener('error', expectedFailure);
        try {
            expect(() => act(() => result.current.site.onThemeChange('Slate'))).toThrow(
                'Missing bundled workspace theme: Slate',
            );
            expect(insert).not.toHaveBeenCalled();
            expect(document.head.querySelector('link[data-workspace-theme="Slate"]')).toBeNull();
            expect(original.isConnected).toBe(false);
            if (version.startsWith('19.')) expect(reported).not.toHaveBeenCalled();
            else {
                expect(reported).toHaveBeenCalled();
                for (const [diagnostic] of reported.mock.calls)
                    expect(String(diagnostic)).toContain('TestComponent');
            }
        } finally {
            window.removeEventListener('error', expectedFailure);
            reported.mockRestore();
        }
    });
    it.each([undefined, 'previous', ''])(
        'restores host theme %s after preferences and load recovery',
        (previous) => {
            const root = document.documentElement;
            if (previous === undefined) delete root.dataset.bsTheme;
            else root.dataset.bsTheme = previous;
            root.style.colorScheme = 'original';
            const { result, unmount } = renderHook(useShowcaseTheme);
            expect(result.current.ready).toBe(false);
            const sandstone = currentStylesheet();
            expect(sandstone.href).toContain('sandstone');
            act(() => {
                fireEvent.load(sandstone);
            });
            expect(result.current.ready).toBe(true);
            act(() => result.current.site.onThemeChange('Bootstrap'));
            const bootstrap = currentStylesheet();
            expect(bootstrap.href).toContain('bootstrap');
            act(() => {
                fireEvent.error(bootstrap);
            });
            expect(result.current.error).toContain('could not be loaded');
            expect(bootstrap.isConnected).toBe(false);
            act(() => result.current.site.onThemeChange('Darkly'));
            const darkly = Array.from(
                document.head.querySelectorAll('link[data-workspace-theme]'),
            ).find((link) => link.getAttribute('data-workspace-theme') === 'Darkly');
            if (!darkly) throw new Error('Missing Darkly stylesheet');
            act(() => {
                fireEvent.load(darkly);
            });
            expect(result.current.error).toBe('');
            expect(sandstone.isConnected).toBe(false);
            act(() => result.current.site.onThemeChange('not-a-theme'));
            expect(document.head.querySelectorAll('link[data-workspace-theme]')).toHaveLength(1);
            expect(root.dataset.bsTheme).toBe('light');
            act(() => result.current.site.onModeChange('dark'));
            expect(root.dataset.bsTheme).toBe('dark');
            expect(root.style.colorScheme).toBe(result.current.colorScheme);
            unmount();
            expect(darkly.isConnected).toBe(false);
            expect(darkly.onload).toBeNull();
            expect(root.style.colorScheme).toBe('original');
            expect(root.dataset.bsTheme).toBe(previous);
            expect(Object.hasOwn(root.dataset, 'bsTheme')).toBe(previous !== undefined);
        },
    );
});

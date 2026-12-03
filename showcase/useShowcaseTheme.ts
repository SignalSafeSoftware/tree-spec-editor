import { useEffect, useMemo, useRef, useState } from 'react';
import type { EditorSiteTheme } from '@signalsafe/content-editor-react/EditorLayoutMenu';
import {
    EDITOR_THEMES,
    editorColorScheme,
    isEditorTheme,
    type EditorTheme,
    type EditorColorMode,
} from '@signalsafe/content-editor-react/editorThemes';
import bootstrapCss from 'bootstrap/dist/css/bootstrap.min.css?url';

const themeAssets = import.meta.glob<string>('./node_modules/bootswatch/dist/*/bootstrap.min.css', {
    query: '?url',
    import: 'default',
    eager: true,
});
function stylesheet(theme: EditorTheme): string {
    if (theme === 'Bootstrap') return bootstrapCss;
    const asset = Object.entries(themeAssets).find(([path]) =>
        path.endsWith(`/${theme.toLowerCase()}/bootstrap.min.css`),
    )?.[1];
    if (!asset) throw new Error(`Missing bundled workspace theme: ${theme}`);
    return asset;
}

/** Pages owns its demonstration preferences; production hosts do not receive this capability. */
export function useShowcaseTheme() {
    const [theme, setTheme] = useState<EditorTheme>('Sandstone');
    const [mode, setMode] = useState<EditorColorMode>('light');
    const [ready, setReady] = useState(false);
    const [error, setError] = useState('');
    const current = useRef<HTMLLinkElement | null>(null);
    const colorScheme = editorColorScheme(theme, mode);
    useEffect(() => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = stylesheet(theme);
        link.dataset.workspaceTheme = theme;
        link.onload = () => {
            current.current?.remove();
            current.current = link;
            setReady(true);
            setError('');
        };
        link.onerror = () => {
            setReady(true);
            setError('The selected workspace theme could not be loaded.');
            link.remove();
        };
        document.head.insertBefore(
            link,
            document.head.querySelector('link[rel="stylesheet"], style'),
        );
        return () => {
            link.onload = null;
            link.onerror = null;
            if (current.current !== link) link.remove();
        };
    }, [theme]);
    useEffect(() => () => current.current?.remove(), []);
    useEffect(() => {
        const root = document.documentElement;
        const previous = root.getAttribute('data-bs-theme');
        const previousScheme = root.style.colorScheme;
        root.dataset.bsTheme = mode;
        root.style.colorScheme = colorScheme;
        return () => {
            if (previous === null) root.removeAttribute('data-bs-theme');
            else root.setAttribute('data-bs-theme', previous);
            root.style.colorScheme = previousScheme;
        };
    }, [mode, colorScheme]);
    const site = useMemo<EditorSiteTheme>(
        () => ({
            themes: EDITOR_THEMES,
            theme,
            mode,
            onThemeChange: (value) => {
                if (isEditorTheme(value)) setTheme(value);
            },
            onModeChange: setMode,
        }),
        [theme, mode],
    );
    return { site, colorScheme, ready, error };
}

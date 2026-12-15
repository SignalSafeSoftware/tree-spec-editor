// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AdvancedJsonPanel from '../../src/panels/AdvancedJsonPanel';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

function findHeaderButtons(root: HTMLElement) {
    return filterElements(
        root,
        (node) =>
            node.tagName.toLowerCase() === 'button' &&
            typeof node.getAttribute('class') === 'string' &&
            node.getAttribute('class').includes('graph-editor-btn--neutral'),
    );
}

describe('AdvancedJsonPanel', () => {
    it('renders the default title and the provided children inside the body slot', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(
                    AdvancedJsonPanel,
                    null,
                    React.createElement('div', { 'data-testid': 'editor-slot' }, 'json-here'),
                ),
            );
        });

        const root = renderer!.container;
        const titles = filterElements(
            root,
            (node) =>
                node.tagName.toLowerCase() === 'span' &&
                typeof node.getAttribute('class') === 'string' &&
                node.getAttribute('class').includes('graph-editor-text--bold') &&
                directText(node).includes('Advanced JSON (read-only)'),
        );
        expect(titles).toHaveLength(1);

        const slot = getByAttributes(root, { 'data-testid': 'editor-slot' });
        expect(slot).toBeTruthy();
    });

    it('renders a custom title and subtitle when provided', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(
                    AdvancedJsonPanel,
                    {
                        title: 'Compiled tree_spec',
                        subtitle: 'Read-only preview',
                    },
                    React.createElement('span', null, 'body'),
                ),
            );
        });

        const root = renderer!.container;
        const titles = filterElements(
            root,
            (node) =>
                node.tagName.toLowerCase() === 'span' &&
                typeof node.getAttribute('class') === 'string' &&
                node.getAttribute('class').includes('graph-editor-text--bold') &&
                directText(node).includes('Compiled tree_spec'),
        );
        expect(titles).toHaveLength(1);

        const subtitles = filterElements(
            root,
            (node) =>
                node.tagName.toLowerCase() === 'div' &&
                typeof node.getAttribute('class') === 'string' &&
                node.getAttribute('class').includes('graph-editor-muted') &&
                directText(node).includes('Read-only preview'),
        );
        expect(subtitles).toHaveLength(1);
    });

    it('hides the expand/collapse button group when no callbacks are provided', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(
                    AdvancedJsonPanel,
                    null,
                    React.createElement('span', null, 'body'),
                ),
            );
        });

        const root = renderer!.container;
        const buttonGroups = filterElements(
            root,
            (node) =>
                node.tagName.toLowerCase() === 'div' &&
                typeof node.getAttribute('class') === 'string' &&
                node.getAttribute('class').includes('graph-editor-btn-group'),
        );
        expect(buttonGroups).toHaveLength(0);
    });

    it('renders expand and collapse buttons that invoke the matching callbacks', async () => {
        const onExpandAll = vi.fn();
        const onCollapseAll = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(
                    AdvancedJsonPanel,
                    { onExpandAll, onCollapseAll },
                    React.createElement('span', null, 'body'),
                ),
            );
        });

        const buttons = findHeaderButtons(renderer!.container);
        expect(buttons).toHaveLength(2);

        await act(async () => {
            fireEvent.click(buttons[0]);
        });
        expect(onExpandAll).toHaveBeenCalledTimes(1);

        await act(async () => {
            fireEvent.click(buttons[1]);
        });
        expect(onCollapseAll).toHaveBeenCalledTimes(1);
    });

    it('renders only the expand button when collapse callback is omitted', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(
                    AdvancedJsonPanel,
                    {
                        onExpandAll: vi.fn(),
                        expandAllLabel: 'Open all',
                    },
                    React.createElement('span', null, 'body'),
                ),
            );
        });

        const buttons = findHeaderButtons(renderer!.container);
        expect(buttons).toHaveLength(1);
        // The button text content is the label string.
        expect(JSON.stringify(directText(buttons[0]))).toContain('Open all');
    });

    it('renders only the collapse button when expand callback is omitted', async () => {
        const onCollapseAll = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(
                    AdvancedJsonPanel,
                    {
                        onCollapseAll,
                        collapseAllLabel: 'Close all',
                    },
                    React.createElement('span', null, 'body'),
                ),
            );
        });

        const buttons = findHeaderButtons(renderer!.container);
        expect(buttons).toHaveLength(1);
        expect(JSON.stringify(directText(buttons[0]))).toContain('Close all');
        await act(async () => {
            fireEvent.click(buttons[0]);
        });
        expect(onCollapseAll).toHaveBeenCalledTimes(1);
    });

    it('applies a custom className to the outer card element', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(
                    AdvancedJsonPanel,
                    { className: 'shadow-sm' },
                    React.createElement('span', null, 'body'),
                ),
            );
        });

        const root = renderer!.container;
        const cards = filterElements(
            root,
            (node) =>
                node.tagName.toLowerCase() === 'div' &&
                typeof node.getAttribute('class') === 'string' &&
                node.getAttribute('class').includes('graph-editor-card') &&
                node.getAttribute('class').includes('shadow-sm'),
        );
        expect(cards).toHaveLength(1);
    });
});

import { getByAttributes, filterElements, directText } from '../domQueries';

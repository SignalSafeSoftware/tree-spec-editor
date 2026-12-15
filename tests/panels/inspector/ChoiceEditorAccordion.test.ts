// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import InspectorPanel from '../../../src/panels/InspectorPanel';
import type { EditorTree } from '@signalsafe/tree-spec-editor-core';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

function createTree(): EditorTree {
    return {
        start_node: 'start',
        nodes: {
            start: {
                id: 'start',
                type: 'prompt',
                prompt: 'Review',
                choices: [
                    { id: 'go', label: 'Go forward' },
                    { id: 'stay', label: '' },
                ],
                position: { x: 0, y: 0 },
            },
        },
        transitions: [],
    };
}

describe('InspectorPanel collapsible choices', () => {
    let renderer: RenderResult | null = null;

    afterEach(() => {
        renderer?.unmount();
        renderer = null;
    });

    async function render(collapsibleChoices?: boolean) {
        const tree = createTree();
        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: tree.nodes.start!,
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    collapsibleChoices,
                }),
            );
        });
    }

    const toggles = () =>
        filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'button' &&
                node.getAttribute('class') === 'graph-editor-choice-toggle',
        );

    it('renders no toggles by default', async () => {
        await render();
        expect(toggles()).toHaveLength(0);
    });

    it('starts collapsed, falls back to the choice id and opens one choice at a time', async () => {
        await render(true);
        const [first, second] = toggles();
        expect(getByTag(first, 'span').getAttribute('title')).toBe('Go forward');
        expect(getByTag(second, 'span').getAttribute('title')).toBe('stay');
        expect(toggles().map((toggle) => toggle.getAttribute('aria-expanded'))).toEqual([
            'false',
            'false',
        ]);

        await act(async () => {
            fireEvent.click(first!);
        });
        expect(toggles().map((toggle) => toggle.getAttribute('aria-expanded'))).toEqual([
            'true',
            'false',
        ]);

        await act(async () => {
            fireEvent.click(toggles()[1]!);
        });
        expect(toggles().map((toggle) => toggle.getAttribute('aria-expanded'))).toEqual([
            'false',
            'true',
        ]);

        await act(async () => {
            fireEvent.click(toggles()[1]!);
        });
        expect(toggles().map((toggle) => toggle.getAttribute('aria-expanded'))).toEqual([
            'false',
            'false',
        ]);
    });

    it('hides the card body while collapsed', async () => {
        await render(true);
        const bodies = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'div' &&
                typeof node.getAttribute('id') === 'string' &&
                node.getAttribute('id').startsWith('choice-editor-body-'),
        );
        expect(bodies.map((body) => body.hasAttribute('hidden'))).toEqual([true, true]);
    });
});

import { getByTag, filterElements } from '../../domQueries';

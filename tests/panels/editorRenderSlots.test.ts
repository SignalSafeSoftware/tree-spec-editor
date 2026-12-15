// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import InspectorPanel from '../../src/panels/InspectorPanel';
import type { InspectorNodeRenderContext } from '../../src/panels/InspectorPanel';
import SelectedEdgePanel from '../../src/panels/SelectedEdgePanel';
import type { EditorNode, EditorTree } from '@signalsafe/tree-spec-editor-core';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

function createTree(): EditorTree {
    return {
        start_node: 'start',
        nodes: {
            start: {
                id: 'start',
                type: 'prompt',
                prompt: 'Review',
                choices: [{ id: 'go', label: 'Go' }],
                position: { x: 0, y: 0 },
            },
        },
        transitions: [{ id: 'edge-1', fromNodeId: 'start', fromChoiceId: 'go', toNodeId: 'next' }],
    };
}

function startNode(tree: EditorTree): EditorNode {
    return tree.nodes.start as EditorNode;
}

describe('editor render slots', () => {
    let renderer: RenderResult | null = null;

    afterEach(() => {
        renderer?.unmount();
        renderer = null;
    });

    it('InspectorPanel renders prompt, node, and choice extension slots', async () => {
        const promptSlot = vi.fn((ctx: InspectorNodeRenderContext) =>
            React.createElement(
                'button',
                {
                    type: 'button',
                    'data-testid': 'prompt-field',
                    onClick: () => ctx.onUpdateNode({ prompt: 'Updated prompt' }),
                },
                ctx.node.prompt,
            ),
        );
        const nodeSlot = vi.fn(() =>
            React.createElement('div', { 'data-testid': 'extra-node' }, 'node slot'),
        );
        const choiceSlot = vi.fn(() =>
            React.createElement('div', { 'data-testid': 'extra-choice' }, 'choice slot'),
        );

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree: createTree(),
                    selectedNode: startNode(createTree()),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    renderPromptField: promptSlot,
                    renderExtraNodeFields: nodeSlot,
                    renderExtraChoiceFields: choiceSlot,
                }),
            );
        });

        expect(
            getByAttributes(renderer!.container, { 'data-testid': 'prompt-field' }),
        ).toBeTruthy();
        expect(getByAttributes(renderer!.container, { 'data-testid': 'extra-node' })).toBeTruthy();
        expect(
            getByAttributes(renderer!.container, { 'data-testid': 'extra-choice' }),
        ).toBeTruthy();
        expect(
            filterElements(
                renderer!.container,
                (node) => node.tagName.toLowerCase() === 'textarea',
            ),
        ).toHaveLength(0);
        expect(promptSlot).toHaveBeenCalled();
        expect(nodeSlot).toHaveBeenCalled();
        expect(choiceSlot).toHaveBeenCalled();
    });

    it('SelectedEdgePanel uses renderDetails slot for custom edge breadcrumbs', async () => {
        const renderDetails = vi.fn((_edge, ctx) =>
            React.createElement(
                'button',
                { type: 'button', onClick: () => ctx.onNodeSelect('start') },
                'Custom edge',
            ),
        );
        const onNodeSelect = vi.fn();
        const selectedEdge = createTree().transitions[0]!;

        await act(async () => {
            renderer = renderDom(
                React.createElement(SelectedEdgePanel, {
                    selectedEdge,
                    onNodeSelect,
                    renderDetails,
                }),
            );
        });

        expect(renderDetails).toHaveBeenCalled();
        const button = getByTag(renderer!.container, 'button');
        await act(async () => {
            fireEvent.click(button);
        });
        expect(onNodeSelect).toHaveBeenCalledWith('start');
    });
});

import { getByTag, getByAttributes, filterElements } from '../domQueries';

// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { END_NODE_ID, type EditorNode, type EditorTree } from '@signalsafe/tree-spec-editor-core';
import InspectorPanel from '../../../src/panels/InspectorPanel';
import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

let renderer: RenderResult | undefined;
afterEach(() => renderer?.unmount());
async function render(isPublished?: boolean) {
    const selectedNode: EditorNode = {
        id: 's',
        type: 'prompt',
        prompt: 'Inspect',
        choices: [{ id: 'go', label: 'Go forward' }],
    };
    const tree: EditorTree = {
        start_node: 's',
        nodes: { s: selectedNode },
        transitions: [
            {
                id: 't',
                fromNodeId: 's',
                fromChoiceId: 'go',
                toNodeId: END_NODE_ID,
                outcome: 'safe',
            },
        ],
    };
    const update = vi.fn<(patch: Partial<EditorNode>) => void>();
    const target = vi.fn<(choice: string, node: string) => void>();
    await act(async () => {
        renderer = renderDom(
            React.createElement(InspectorPanel, {
                tree,
                selectedNode,
                isPublished,
                collapsibleChoices: true,
                onUpdateSelectedNode: update,
                onAddChoice: vi.fn(),
                onDeleteChoice: vi.fn(),
                onSetChoiceTarget: target,
                onSetChoiceOutcome: vi.fn(),
            }),
        );
    });
    if (renderer === undefined) throw new Error('Missing inspector renderer');
    const root = renderer.container;
    function requiredByValue(nodes: HTMLElement[], value: string) {
        const node = nodes.find((item) => controlValue(item) === value);
        if (node === undefined) throw new Error(`Missing inspector control: ${value}`);
        return node;
    }
    return {
        update,
        target,
        toggle: () => getByAttributes(root, { className: 'graph-editor-choice-toggle' }),
        label: () => requiredByValue(getAllByTag(root, 'input'), 'Go forward'),
        next: () => requiredByValue(getAllByTag(root, 'select'), END_NODE_ID),
        outcome: () => requiredByValue(getAllByTag(root, 'select'), 'safe'),
    };
}
it('keeps published choice disclosure operable while mutation fields are disabled', async () => {
    const panel = await render(true);
    expect(panel.toggle().hasAttribute('disabled')).not.toBe(true);
    expect(panel.toggle().getAttribute('aria-expanded')).toBe('false');
    await act(async () => fireEvent.click(panel.toggle()));
    expect(panel.toggle().getAttribute('aria-expanded')).toBe('true');
    expect(panel.label().hasAttribute('disabled')).toBe(true);
    expect(panel.next().hasAttribute('disabled')).toBe(true);
    expect(panel.outcome().hasAttribute('disabled')).toBe(true);
    await act(async () => fireEvent.click(panel.toggle()));
    expect(panel.toggle().getAttribute('aria-expanded')).toBe('false');
    expect(panel.update).not.toHaveBeenCalled();
    expect(panel.target).not.toHaveBeenCalled();
});
it.each([undefined, false])('preserves mutable default behavior for flag %s', async (published) => {
    const panel = await render(published);
    await act(async () => fireEvent.click(panel.toggle()));
    expect(panel.label().hasAttribute('disabled')).toBe(false);
    expect(panel.next().hasAttribute('disabled')).toBe(false);
    await act(async () => {
        fireEvent.change(panel.label(), { target: { value: 'Changed label' } });
        fireEvent.change(panel.next(), { target: { value: 's' } });
    });
    expect(panel.update).toHaveBeenCalledWith({ choices: [{ id: 'go', label: 'Changed label' }] });
    expect(panel.target).toHaveBeenCalledWith('go', 's');
});

import { getAllByTag, getByAttributes, controlValue } from '../../domQueries';

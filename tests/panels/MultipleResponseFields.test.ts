// @vitest-environment jsdom
import React from 'react';
import { afterEach, it, expect, vi } from 'vitest';
import type { EditorNode, EditorTree } from '@signalsafe/tree-spec-editor-core';
import NodeResponseFields from '../../src/panels/inspector/NodeResponseFields';
import ChoiceResponseMatch from '../../src/panels/inspector/ChoiceResponseMatch';
import ChoiceEditorList from '../../src/panels/inspector/ChoiceEditorList';
import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';
let renderer: RenderResult | undefined;
function view() {
    if (!renderer) throw new Error('Not rendered');
    return renderer;
}
afterEach(() => {
    if (renderer) act(() => renderer?.unmount());
    renderer = undefined;
});
function node(): EditorNode {
    return {
        id: 'q',
        type: 'prompt',
        prompt: 'Choose',
        response: {
            type: 'multiple',
            options: [
                { id: 'a', label: 'A' },
                { id: 'b', label: 'B' },
                { id: 'c', label: 'C' },
            ],
        },
        choices: [
            { id: 'r', label: 'Route', match: { selected: ['a'] } },
            { id: 'f', label: 'Fallback', match: { otherwise: true } },
            { id: 'x', label: 'Other', match: { selected: ['c'] } },
        ],
    };
}
it('switches response types while preserving edge IDs and supplies add/edit/remove option actions', () => {
    const update = vi.fn();
    let value = node();
    delete value.response;
    act(() => {
        renderer = renderDom(
            React.createElement(NodeResponseFields, { node: value, disabled: false, update }),
        );
    });
    act(() =>
        fireEvent.change(getByTag(view().container, 'select'), { target: { value: 'multiple' } }),
    );
    expect(update.mock.lastCall?.[0].choices.map((choice: { id: string }) => choice.id)).toEqual([
        'r',
        'f',
        'x',
    ]);
    expect(update.mock.lastCall?.[0].choices[2].match).toEqual({ otherwise: true });
    value = node();
    act(() =>
        view().rerender(
            React.createElement(NodeResponseFields, { node: value, disabled: false, update }),
        ),
    );
    act(() =>
        fireEvent.change(getAllByTag(view().container, 'input')[1], {
            target: { value: 'Edited B' },
        }),
    );
    expect(update.mock.lastCall?.[0].response.options[1].label).toBe('Edited B');
    const remove = getAllByTag(view().container, 'button').find(
        (item) => item.getAttribute('aria-label') === 'Remove option 2',
    );
    expect(remove).toBeDefined();
    act(() => fireEvent.click(remove));
    expect(update.mock.lastCall?.[0].response.options).toHaveLength(2);
    const add = getAllByTag(view().container, 'button').find((item) =>
        directText(item).includes('Add answer option'),
    );
    act(() => fireEvent.click(add));
    expect(update.mock.lastCall?.[0].response.options).toHaveLength(4);
    act(() =>
        fireEvent.change(getByTag(view().container, 'select'), { target: { value: 'single' } }),
    );
    expect(
        update.mock.lastCall?.[0].choices.every(
            (choice: { match?: unknown }) => choice.match === undefined,
        ),
    ).toBe(true);
});
it('disables published controls and guards options referenced by a rule', () => {
    const value = node();
    act(() => {
        renderer = renderDom(
            React.createElement(NodeResponseFields, {
                node: value,
                disabled: true,
                update: vi.fn(),
            }),
        );
    });
    expect(getByTag(view().container, 'fieldset').hasAttribute('disabled')).toBe(true);
    expect(getByTag(view().container, 'select').hasAttribute('disabled')).toBe(true);
    expect(
        getAllByTag(view().container, 'button')
            .find((item) => item.getAttribute('aria-label') === 'Remove option 1')
            .hasAttribute('disabled'),
    ).toBe(true);
});
it('edits exact sets and moves the fallback without modifying route identity', () => {
    const value = node();
    const update = vi.fn();
    act(() => {
        renderer = renderDom(
            React.createElement(ChoiceResponseMatch, {
                node: value,
                choice: value.choices[0],
                disabled: false,
                update,
            }),
        );
    });
    act(() => fireEvent.click(getAllByTag(view().container, 'input')[2]));
    expect(update.mock.lastCall?.[0].choices[0].match).toEqual({ selected: ['a', 'b'] });
    act(() => fireEvent.click(getAllByTag(view().container, 'input')[1]));
    expect(update.mock.lastCall?.[0].choices[0].match).toEqual({ selected: [] });
    act(() => fireEvent.click(getAllByTag(view().container, 'input')[0]));
    expect(update.mock.lastCall?.[0].choices[0].match).toEqual({ otherwise: true });
    expect(update.mock.lastCall?.[0].choices[1].match).toEqual({ selected: [] });
    expect(update.mock.lastCall?.[0].choices[2].match).toEqual({ selected: ['c'] });
    value.choices[0] = { ...value.choices[0], match: { otherwise: true } };
    act(() =>
        view().rerender(
            React.createElement(ChoiceResponseMatch, {
                node: value,
                choice: value.choices[0],
                disabled: false,
                update,
            }),
        ),
    );
    act(() => fireEvent.click(getAllByTag(view().container, 'input')[0]));
    expect(update.mock.lastCall?.[0].choices[0].match).toEqual({ selected: [] });
    act(() =>
        view().rerender(
            React.createElement(ChoiceResponseMatch, {
                node: value,
                choice: value.choices[1],
                disabled: true,
                update,
            }),
        ),
    );
    expect(getAllByTag(view().container, 'input')).toHaveLength(1);
    expect(getByTag(view().container, 'fieldset').hasAttribute('disabled')).toBe(true);
    value.choices[0] = { id: 'r', label: '' };
    act(() =>
        view().rerender(
            React.createElement(ChoiceResponseMatch, {
                node: value,
                choice: value.choices[0],
                disabled: false,
                update,
            }),
        ),
    );
    expect(directText(getByTag(view().container, 'legend')).join('')).toContain('r');
    delete value.response;
    act(() =>
        view().rerender(
            React.createElement(ChoiceResponseMatch, {
                node: value,
                choice: value.choices[0],
                disabled: false,
                update,
            }),
        ),
    );
    expect(view().container.firstChild).toBeNull();
});
it('labels the outgoing choice collection as Routes for multiple selection', () => {
    const value = node();
    const tree: EditorTree = { start_node: 'q', nodes: { q: value }, transitions: [] };
    act(() => {
        renderer = renderDom(
            React.createElement(ChoiceEditorList, {
                tree,
                selectedNode: value,
                focusChoiceId: null,
                isPublished: false,
                onUpdateSelectedNode: vi.fn(),
                onAddChoice: vi.fn(),
                onDeleteChoice: vi.fn(),
                onSetChoiceTarget: vi.fn(),
                onSetChoiceOutcome: vi.fn(),
                outcomeOptions: [],
                hideOutcomeField: false,
            }),
        );
    });
    expect(
        getAllByTag(view().container, 'span').some((item) => directText(item).includes('Routes')),
    ).toBe(true);
});

import { getByTag, getAllByTag, directText } from '../domQueries';

// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import NodeChoiceOutline, { type NodeChoiceOutlineProps } from '../../src/panels/NodeChoiceOutline';
import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';
let renderer: RenderResult | undefined;
const node = {
    id: 'question',
    type: 'prompt',
    prompt: 'Prompt content',
    choices: [
        { id: 'a', label: 'Alpha' },
        { id: 'b', label: '' },
    ],
};
function mount(patch: Partial<NodeChoiceOutlineProps> = {}) {
    const props = {
        node,
        active: false,
        searching: false,
        readOnly: false,
        onSelectNode: vi.fn(),
        ...patch,
    };
    act(() => {
        renderer = renderDom(React.createElement(NodeChoiceOutline, props));
    });
    if (!renderer) throw new Error('Not mounted');
    return { root: renderer.container, props };
}
afterEach(() => {
    act(() => renderer?.unmount());
    renderer = undefined;
});
it('expands nodes and selects child choices using their full label or key', () => {
    const select = vi.fn();
    const { root, props } = mount({ onSelectChoice: select });
    expect(getByTag(root, 'ul').hasAttribute('hidden')).toBe(true);
    act(() => fireEvent.click(getByAttributes(root, { 'aria-label': 'Expand node question' })));
    expect(getByTag(root, 'ul').hasAttribute('hidden')).toBe(false);
    act(() => fireEvent.click(getByAttributes(root, { title: 'a' })));
    expect(select).toHaveBeenCalledWith('a');
    expect(
        directText(getByAttributes(root, { title: 'b' })).filter(
            (child) => typeof child === 'string',
        ),
    ).toEqual(['b']);
    act(() => fireEvent.click(getByAttributes(root, { title: 'question' })));
    expect(props.onSelectNode).toHaveBeenCalledOnce();
    act(() => fireEvent.click(getByAttributes(root, { 'aria-label': 'Collapse node question' })));
    expect(getByTag(root, 'ul').hasAttribute('hidden')).toBe(true);
});
it('shows active actions and keeps read-only controls disabled without disabling selection', () => {
    const add = vi.fn(),
        remove = vi.fn(),
        duplicate = vi.fn();
    const { root, props } = mount({
        active: true,
        focusChoiceId: null,
        onAddChoice: add,
        onDeleteNode: remove,
        onDuplicateNode: duplicate,
        readOnly: true,
    });
    expect(getByAttributes(root, { title: 'a' }).getAttribute('aria-current')).toBeNull();
    expect(getByAttributes(root, { title: 'question' }).getAttribute('aria-current')).toBe('true');
    expect(
        getByAttributes(root, { 'aria-label': 'Add choice to question' }).hasAttribute('disabled'),
    ).toBe(true);
    expect(
        getByAttributes(root, { 'aria-label': 'Delete node question' }).hasAttribute('disabled'),
    ).toBe(true);
    act(() => fireEvent.click(getByAttributes(root, { 'aria-label': 'Add choice to question' })));
    expect(add).not.toHaveBeenCalled();
    act(() => fireEvent.click(getByAttributes(root, { 'aria-label': 'Delete node question' })));
    expect(remove).not.toHaveBeenCalled();
    expect(
        getByAttributes(root, { 'aria-label': 'Duplicate node question' }).hasAttribute('disabled'),
    ).toBe(true);
    act(() => fireEvent.click(getByAttributes(root, { 'aria-label': 'Duplicate node question' })));
    expect(duplicate).not.toHaveBeenCalled();
    act(() => fireEvent.click(getByAttributes(root, { title: 'question' })));
    expect(props.onSelectNode).toHaveBeenCalledOnce();
    act(() =>
        renderer?.rerender(React.createElement(NodeChoiceOutline, { ...props, readOnly: false })),
    );
    for (const label of [
        'Add choice to question',
        'Delete node question',
        'Duplicate node question',
    ]) {
        fireEvent.click(getByAttributes(root, { 'aria-label': label }));
    }
    expect(add).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledOnce();
    expect(duplicate).toHaveBeenCalledOnce();
});
it('keeps search results expanded and tolerates omitted actions and selection handlers', () => {
    const { root } = mount({ active: true, searching: true, node: { ...node, type: 'legacy' } });
    expect(getByAttributes(root, { title: 'question' }).getAttribute('aria-current')).toBe('true');
    expect(getAllByAttributes(root, { 'aria-label': 'Prompt' })).toHaveLength(0);
    act(() => fireEvent.click(getByAttributes(root, { title: 'a' })));
    act(() => fireEvent.click(getByAttributes(root, { 'aria-label': 'Collapse node question' })));
    expect(getByTag(root, 'ul').hasAttribute('hidden')).toBe(false);
});

import { getByTag, getByAttributes, getAllByAttributes, directText } from '../domQueries';

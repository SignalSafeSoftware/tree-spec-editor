import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import NodeChoiceOutline, { type NodeChoiceOutlineProps } from '../../src/panels/NodeChoiceOutline';
import { TestRenderer, act } from '../reactTestRenderer';
let renderer: TestRenderer.ReactTestRenderer | undefined;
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
        renderer = TestRenderer.create(React.createElement(NodeChoiceOutline, props));
    });
    if (!renderer) throw new Error('Not mounted');
    return { root: renderer.root, props };
}
afterEach(() => {
    act(() => renderer?.unmount());
    renderer = undefined;
});
it('expands nodes and selects child choices using their full label or key', () => {
    const select = vi.fn();
    const { root, props } = mount({ onSelectChoice: select });
    expect(root.findByType('ul').props.hidden).toBe(true);
    act(() => root.findByProps({ 'aria-label': 'Expand node question' }).props.onClick());
    expect(root.findByType('ul').props.hidden).toBe(false);
    act(() => root.findByProps({ title: 'a' }).props.onClick());
    expect(select).toHaveBeenCalledWith('a');
    expect(
        root.findByProps({ title: 'b' }).children.filter((child) => typeof child === 'string'),
    ).toEqual(['b']);
    act(() => root.findByProps({ title: 'question' }).props.onClick());
    expect(props.onSelectNode).toHaveBeenCalledOnce();
    act(() => root.findByProps({ 'aria-label': 'Collapse node question' }).props.onClick());
    expect(root.findByType('ul').props.hidden).toBe(true);
});
it('shows active actions and keeps read-only controls disabled without disabling selection', () => {
    const add = vi.fn(),
        remove = vi.fn(),
        duplicate = vi.fn();
    const { root } = mount({
        active: true,
        focusChoiceId: null,
        onAddChoice: add,
        onDeleteNode: remove,
        onDuplicateNode: duplicate,
        readOnly: true,
    });
    expect(root.findByProps({ title: 'a' }).props['aria-current']).toBeUndefined();
    expect(root.findByProps({ title: 'question' }).props['aria-current']).toBe('true');
    expect(root.findByProps({ 'aria-label': 'Add choice to question' }).props.disabled).toBe(true);
    expect(root.findByProps({ 'aria-label': 'Delete node question' }).props.disabled).toBe(true);
    act(() => root.findByProps({ 'aria-label': 'Add choice to question' }).props.onClick());
    expect(add).toHaveBeenCalledOnce();
    act(() => root.findByProps({ 'aria-label': 'Delete node question' }).props.onClick());
    expect(remove).toHaveBeenCalledOnce();
    expect(root.findByProps({ 'aria-label': 'Duplicate node question' }).props.disabled).toBe(true);
    act(() => root.findByProps({ 'aria-label': 'Duplicate node question' }).props.onClick());
    expect(duplicate).toHaveBeenCalledOnce();
});
it('keeps search results expanded and tolerates omitted actions and selection handlers', () => {
    const { root } = mount({ active: true, searching: true, node: { ...node, type: 'legacy' } });
    expect(root.findByProps({ title: 'question' }).props['aria-current']).toBe('true');
    expect(root.findAllByProps({ 'aria-label': 'Prompt' })).toHaveLength(0);
    act(() => root.findByProps({ title: 'a' }).props.onClick());
    act(() => root.findByProps({ 'aria-label': 'Collapse node question' }).props.onClick());
    expect(root.findByType('ul').props.hidden).toBe(false);
});

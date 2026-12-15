// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import ChoiceOutlineRows, { type ChoiceOutlineRowsProps } from '../../src/panels/ChoiceOutlineRows';
import {
    render as renderDom,
    act,
    createEvent,
    fireEvent,
    type RenderResult,
} from '@testing-library/react';
let renderer: RenderResult | undefined;
const choices = [
    { id: 'a', label: 'Alpha' },
    { id: 'b', label: '' },
];
function mount(patch: Partial<ChoiceOutlineRowsProps> = {}) {
    const props = {
        choices,
        readOnly: false,
        ...patch,
    };
    act(() => {
        renderer = renderDom(React.createElement(ChoiceOutlineRows, props));
    });
    if (!renderer) throw new Error('Not rendered');
    return renderer.container;
}
function event(key = '') {
    return {
        key,
        dataTransfer: { effectAllowed: 'none', dropEffect: 'none', setData: vi.fn() },
    };
}
afterEach(() => {
    act(() => renderer?.unmount());
    renderer = undefined;
});
it('drags choices to a sibling position and clears the drop marker', () => {
    const select = vi.fn(),
        reorder = vi.fn();
    const root = mount({ onSelect: select, onReorder: reorder, selectedId: 'a' });
    const rows = getAllByTag(root, 'li');
    const grip = getByAttributes(root, { 'aria-label': 'Reorder choice a' });
    const overBefore = createEvent.dragOver(rows[1], { ...event(), cancelable: true });
    const dropBefore = createEvent.drop(rows[1], { ...event(), cancelable: true });
    const bubbledOver = vi.fn();
    const bubbledDrop = vi.fn();
    root.addEventListener('dragover', bubbledOver);
    root.addEventListener('drop', bubbledDrop);
    act(() => {
        fireEvent(rows[1], overBefore);
        fireEvent(rows[1], dropBefore);
    });
    expect(overBefore.cancelable).toBe(true);
    expect(dropBefore.cancelable).toBe(true);
    expect(overBefore.defaultPrevented).toBe(false);
    expect(dropBefore.defaultPrevented).toBe(false);
    expect(bubbledOver).toHaveBeenCalledExactlyOnceWith(overBefore);
    expect(bubbledDrop).toHaveBeenCalledExactlyOnceWith(dropBefore);
    expect(reorder).not.toHaveBeenCalled();
    expect(select).not.toHaveBeenCalled();
    expect(rows[1].getAttribute('class')).not.toContain('graph-editor-choice-drop-target');
    const drag = event();
    act(() => fireEvent.dragStart(grip, drag));
    expect(drag.dataTransfer.setData).toHaveBeenCalledWith('text/plain', 'a');
    expect(select).toHaveBeenCalledWith('a');
    const activeOver = createEvent.dragOver(rows[1], { ...drag, cancelable: true });
    act(() => {
        fireEvent(rows[1], activeOver);
    });
    expect(activeOver.defaultPrevented).toBe(true);
    expect(rows[1].getAttribute('class')).toContain('graph-editor-choice-drop-target');
    const activeDrop = createEvent.drop(rows[1], { ...drag, cancelable: true });
    act(() => {
        fireEvent(rows[1], activeDrop);
    });
    expect(activeDrop.defaultPrevented).toBe(true);
    expect(reorder).toHaveBeenCalledWith('a', 1);
    expect(rows[1].getAttribute('class')).not.toContain('graph-editor-choice-drop-target');
    act(() => fireEvent.dragEnd(grip));
    act(() => fireEvent.click(getByAttributes(root, { title: 'a' })));
    expect(select).toHaveBeenCalledTimes(2);
    expect(getByAttributes(root, { title: 'a' }).getAttribute('aria-current')).toBe('true');
});
it('supports keyboard movement, bounds, fallback labels and absent selection callbacks', () => {
    const reorder = vi.fn();
    const root = mount({ onReorder: reorder });
    const first = getByAttributes(root, { 'aria-label': 'Reorder choice a' });
    const last = getByAttributes(root, { 'aria-label': 'Reorder choice b' });
    act(() => fireEvent.keyDown(first, event('ArrowDown')));
    expect(reorder).toHaveBeenLastCalledWith('a', 1);
    act(() => fireEvent.keyDown(last, event('ArrowUp')));
    expect(reorder).toHaveBeenLastCalledWith('b', 0);
    act(() => {
        fireEvent.keyDown(first, event('ArrowUp'));
        fireEvent.keyDown(last, event('ArrowDown'));
        fireEvent.keyDown(first, event('Enter'));
    });
    expect(reorder).toHaveBeenCalledTimes(2);
    act(() => {
        fireEvent.dragStart(first, event());
        fireEvent.dragEnd(first);
        fireEvent.click(getByAttributes(root, { title: 'b' }));
    });
});
it('keeps published choices selectable while rejecting drag and keyboard mutations', () => {
    const reorder = vi.fn();
    const root = mount({ onReorder: reorder, readOnly: true });
    const grip = getByAttributes(root, { 'aria-label': 'Reorder choice a' });
    expect(grip.hasAttribute('disabled')).toBe(true);
    expect(grip.getAttribute('draggable')).not.toBe('true');
    const drag = event();
    act(() => {
        expect(fireEvent.dragStart(grip, drag)).toBe(false);
        fireEvent.keyDown(grip, event('ArrowDown'));
        fireEvent.dragOver(getAllByTag(root, 'li')[0], drag);
        fireEvent.drop(getAllByTag(root, 'li')[0], drag);
    });
    expect(reorder).not.toHaveBeenCalled();
});
it('omits grips when reordering is not available and ignores outside drops', () => {
    const select = vi.fn();
    const reorder = vi.fn();
    const root = mount({ onSelect: select });
    expect(getAllByAttributes(root, { draggable: true })).toHaveLength(0);
    const row = getAllByTag(root, 'li')[0];
    const outsideDrop = createEvent.drop(row, { ...event(), cancelable: true });
    const bubbled = vi.fn();
    root.addEventListener('drop', bubbled);
    act(() => {
        fireEvent(row, outsideDrop);
    });
    expect(outsideDrop.cancelable).toBe(true);
    expect(outsideDrop.defaultPrevented).toBe(false);
    expect(bubbled).toHaveBeenCalledExactlyOnceWith(outsideDrop);
    expect(select).not.toHaveBeenCalled();

    renderer?.rerender(
        React.createElement(ChoiceOutlineRows, {
            choices,
            readOnly: false,
            onSelect: select,
            onReorder: reorder,
        }),
    );
    fireEvent.dragStart(getByAttributes(root, { 'aria-label': 'Reorder choice a' }), event());
    expect(select).toHaveBeenCalledExactlyOnceWith('a');
    renderer?.rerender(
        React.createElement(ChoiceOutlineRows, { choices, readOnly: false, onSelect: select }),
    );
    expect(getAllByAttributes(root, { draggable: true })).toHaveLength(0);
    const removedCapabilityDrop = createEvent.drop(row, { ...event(), cancelable: true });
    fireEvent(row, removedCapabilityDrop);
    expect(removedCapabilityDrop.defaultPrevented).toBe(false);
    expect(bubbled).toHaveBeenCalledTimes(2);
    expect(bubbled.mock.calls[1][0]).toBe(removedCapabilityDrop);
    expect(reorder).not.toHaveBeenCalled();
    expect(select).toHaveBeenCalledOnce();
});

it.each(['a', 'b'])('shows native action buttons only on selected choice %s', (selectedId) => {
    const reorder = vi.fn(),
        remove = vi.fn();
    const root = mount({ onReorder: reorder, onDelete: remove, selectedId });
    expect(
        getAllByAttributes(root, { 'aria-label': 'Delete choice' }).filter(
            (item) => item.tagName.toLowerCase() === 'button',
        ),
    ).toHaveLength(1);
    const up = getByAttributes(root, { 'aria-label': 'Move choice up' });
    const down = getByAttributes(root, { 'aria-label': 'Move choice down' });
    expect(up.hasAttribute('disabled')).toBe(selectedId === 'a');
    expect(down.hasAttribute('disabled')).toBe(selectedId === 'b');
    act(() => fireEvent.click(selectedId === 'a' ? down : up));
    expect(reorder).toHaveBeenCalledWith(selectedId, selectedId === 'a' ? 1 : 0);
    act(() => fireEvent.click(getByAttributes(root, { 'aria-label': 'Delete choice' })));
    expect(remove).toHaveBeenCalledWith(selectedId);
});
it('disables selected choice action buttons in published trees', () => {
    const root = mount({ selectedId: 'a', onReorder: vi.fn(), onDelete: vi.fn(), readOnly: true });
    for (const label of ['Move choice up', 'Move choice down', 'Delete choice'])
        expect(getByAttributes(root, { 'aria-label': label }).hasAttribute('disabled')).toBe(true);
});
it('renders no mutation buttons without capabilities', () => {
    const root = mount({ selectedId: 'a' });
    expect(getAllByAttributes(root, { 'aria-label': 'Delete choice' })).toHaveLength(0);
    expect(getAllByAttributes(root, { 'aria-label': 'Move choice up' })).toHaveLength(0);
});

import { getAllByTag, getByAttributes, getAllByAttributes } from '../domQueries';

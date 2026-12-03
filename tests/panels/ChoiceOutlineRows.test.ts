import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import ChoiceOutlineRows, { type ChoiceOutlineRowsProps } from '../../src/panels/ChoiceOutlineRows';
import { TestRenderer, act } from '../reactTestRenderer';
let renderer: TestRenderer.ReactTestRenderer | undefined;
function mount(patch: Partial<ChoiceOutlineRowsProps> = {}) {
    const props = {
        choices: [
            { id: 'a', label: 'Alpha' },
            { id: 'b', label: '' },
        ],
        readOnly: false,
        ...patch,
    };
    act(() => {
        renderer = TestRenderer.create(React.createElement(ChoiceOutlineRows, props));
    });
    if (!renderer) throw new Error('Not rendered');
    return renderer.root;
}
function event(key = '') {
    return {
        key,
        preventDefault: vi.fn(),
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
    const rows = root.findAllByType('li');
    const grip = root.findByProps({ 'aria-label': 'Reorder choice a' });
    const before = event();
    act(() => {
        rows[1].props.onDragOver(before);
        rows[1].props.onDrop(before);
    });
    expect(before.preventDefault).not.toHaveBeenCalled();
    const drag = event();
    act(() => grip.props.onDragStart(drag));
    expect(drag.dataTransfer.setData).toHaveBeenCalledWith('text/plain', 'a');
    expect(select).toHaveBeenCalledWith('a');
    act(() => rows[1].props.onDragOver(drag));
    expect(rows[1].props.className).toContain('graph-editor-choice-drop-target');
    act(() => rows[1].props.onDrop(drag));
    expect(reorder).toHaveBeenCalledWith('a', 1);
    expect(rows[1].props.className).not.toContain('graph-editor-choice-drop-target');
    act(() => grip.props.onDragEnd());
    act(() => root.findByProps({ title: 'a' }).props.onClick());
    expect(select).toHaveBeenCalledTimes(2);
    expect(root.findByProps({ title: 'a' }).props['aria-current']).toBe('true');
});
it('supports keyboard movement, bounds, fallback labels and absent selection callbacks', () => {
    const reorder = vi.fn();
    const root = mount({ onReorder: reorder });
    const first = root.findByProps({ 'aria-label': 'Reorder choice a' });
    const last = root.findByProps({ 'aria-label': 'Reorder choice b' });
    act(() => first.props.onKeyDown(event('ArrowDown')));
    expect(reorder).toHaveBeenLastCalledWith('a', 1);
    act(() => last.props.onKeyDown(event('ArrowUp')));
    expect(reorder).toHaveBeenLastCalledWith('b', 0);
    act(() => {
        first.props.onKeyDown(event('ArrowUp'));
        last.props.onKeyDown(event('ArrowDown'));
        first.props.onKeyDown(event('Enter'));
    });
    expect(reorder).toHaveBeenCalledTimes(2);
    act(() => {
        first.props.onDragStart(event());
        first.props.onDragEnd();
        root.findByProps({ title: 'b' }).props.onClick();
    });
});
it('keeps published choices selectable while rejecting drag and keyboard mutations', () => {
    const reorder = vi.fn();
    const root = mount({ onReorder: reorder, readOnly: true });
    const grip = root.findByProps({ 'aria-label': 'Reorder choice a' });
    expect(grip.props.disabled).toBe(true);
    expect(grip.props.draggable).toBe(false);
    const drag = event();
    act(() => {
        grip.props.onDragStart(drag);
        grip.props.onKeyDown(event('ArrowDown'));
        root.findAllByType('li')[0].props.onDragOver(drag);
        root.findAllByType('li')[0].props.onDrop(drag);
    });
    expect(drag.preventDefault).toHaveBeenCalledOnce();
    expect(reorder).not.toHaveBeenCalled();
});
it('omits grips when reordering is not available and ignores outside drops', () => {
    const root = mount();
    expect(root.findAllByProps({ draggable: true })).toHaveLength(0);
    const drag = event();
    act(() => root.findAllByType('li')[0].props.onDrop(drag));
    expect(drag.preventDefault).not.toHaveBeenCalled();
});

it.each(['a','b'])('shows native action buttons only on selected choice %s', selectedId => {
    const reorder=vi.fn(), remove=vi.fn();
    const root=mount({onReorder:reorder,onDelete:remove,selectedId});
    expect(root.findAllByProps({'aria-label':'Delete choice'}).filter(item=>item.type==='button')).toHaveLength(1);
    const up=root.findByProps({'aria-label':'Move choice up'});
    const down=root.findByProps({'aria-label':'Move choice down'});
    expect(up.props.disabled).toBe(selectedId==='a');
    expect(down.props.disabled).toBe(selectedId==='b');
    act(()=> (selectedId==='a'?down:up).props.onClick());
    expect(reorder).toHaveBeenCalledWith(selectedId,selectedId==='a'?1:0);
    act(()=>root.findByProps({'aria-label':'Delete choice'}).props.onClick());
    expect(remove).toHaveBeenCalledWith(selectedId);
});
it('disables selected choice action buttons in published trees',()=>{
    const root=mount({selectedId:'a',onReorder:vi.fn(),onDelete:vi.fn(),readOnly:true});
    for(const label of ['Move choice up','Move choice down','Delete choice'])expect(root.findByProps({'aria-label':label}).props.disabled).toBe(true);
});
it('renders no mutation buttons without capabilities',()=>{
    const root=mount({selectedId:'a'});
    expect(root.findAllByProps({'aria-label':'Delete choice'})).toHaveLength(0);
    expect(root.findAllByProps({'aria-label':'Move choice up'})).toHaveLength(0);
});

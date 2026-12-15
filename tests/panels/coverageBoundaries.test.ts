// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { AUTOSAVE_STATUS, END_NODE_ID, type EditorTree } from '@signalsafe/tree-spec-editor-core';
import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';
import AdvancedJsonPanel from '../../src/panels/AdvancedJsonPanel';
import ChoiceEdgeAppearanceFields from '../../src/panels/ChoiceEdgeAppearanceFields';
import GraphEditorInfoPanel, {
    type GraphEditorInfoPanelProps,
} from '../../src/panels/GraphEditorInfoPanel';
import NodesPanel from '../../src/panels/NodesPanel';
import IssuesPanel from '../../src/panels/IssuesPanel';
import RequiredNodeCard from '../../src/panels/inspector/RequiredNodeCard';
import NodeTypeField from '../../src/panels/inspector/NodeTypeField';
import ChoiceEditorCard from '../../src/panels/inspector/ChoiceEditorCard';
import EdgesPanel from '../../src/panels/EdgesPanel';
import ToolbarPanel, { TOOLBAR_ITEM_KIND, type ToolbarItem } from '../../src/panels/ToolbarPanel';
import { EditorCheckbox, EditorSwitch } from '../../src/ui/primitives';
import PublishReviewModal from '../../src/modals/PublishReviewModal';
import DraftHistoryModal from '../../src/modals/DraftHistoryModal';

let renderer: RenderResult;
function render(element: React.ReactElement) {
    act(() => {
        renderer = renderDom(element);
    });
    return renderer.container;
}
afterEach(() => {
    act(() => renderer?.unmount());
});
function graph(): EditorTree {
    return {
        start_node: 'n1',
        nodes: {
            n1: {
                id: 'n1',
                type: 'prompt',
                prompt: 'Choose',
                choices: [
                    { id: 'c1', label: 'First' },
                    { id: 'other', label: '' },
                ],
            },
        },
        transitions: [],
    };
}

it('discloses advanced JSON even with only a collapse action', () => {
    const onCollapseAll = vi.fn();
    const root = render(
        React.createElement(AdvancedJsonPanel, { children: 'Draft', onCollapseAll }),
    );
    const toggle = getByAttributes(root, { 'aria-expanded': true });
    act(() => fireEvent.click(toggle));
    expect(getByAttributes(root, { 'aria-expanded': false })).toBeDefined();
    expect(
        filterElements(root, (node) => node.getAttribute('aria-hidden') === 'true'),
    ).toHaveLength(1);
    fireEvent.click(
        getAllByTag(root, 'button').find((button) => directText(button).includes('Compress all'))!,
    );
    expect(onCollapseAll).toHaveBeenCalledOnce();
});

it('resets an authored edge color and exposes a disabled reset for defaults', () => {
    const onPatch = vi.fn();
    const root = render(
        React.createElement(ChoiceEdgeAppearanceFields, {
            choice: {
                id: 'c1',
                label: 'First',
                render_hints: { editor: { strokeColor: '#123456' } },
            },
            onPatch,
        }),
    );
    fireEvent.click(getByTag(root, 'button'));
    expect(onPatch).toHaveBeenCalledExactlyOnceWith({ strokeColor: undefined });
});

it('keeps native checkbox and switch labels optional', () => {
    const root = render(
        React.createElement(
            React.Fragment,
            null,
            React.createElement(EditorCheckbox),
            React.createElement(EditorCheckbox, { label: 'Named' }),
            React.createElement(EditorSwitch),
        ),
    );
    expect(getAllByTag(root, 'input')).toHaveLength(3);
    expect(getAllByTag(root, 'span').map((span) => directText(span).join(''))).toEqual(['Named']);
});

it('renders an empty publish review without invoking a diff provider', () => {
    const computeDiffSummary = vi.fn();
    const root = render(
        React.createElement(PublishReviewModal, {
            show: true,
            tree: null,
            baselineTree: null,
            issues: [],
            publishing: false,
            onClose: vi.fn(),
            onPublish: vi.fn(),
            computeDiffSummary,
        }),
    );
    expect(getAllByTag(root, 'li')).toHaveLength(0);
    expect(computeDiffSummary).not.toHaveBeenCalled();
});

it('disables snapshot creation for an empty draft while retaining the modal', () => {
    const root = render(
        React.createElement(DraftHistoryModal, {
            show: true,
            tree: null,
            loadingSnapshots: false,
            snapshots: [],
            restoringSnapshotId: null,
            creatingSnapshot: false,
            onClose: vi.fn(),
            onCreateSnapshot: vi.fn(),
            onRestoreSnapshot: vi.fn(),
        }),
    );
    expect(
        getAllByTag(root, 'button')
            .find((button) => directText(button).includes('Create snapshot'))!
            .hasAttribute('disabled'),
    ).toBe(true);
});

it('keeps information navigation safe when its focus target is detached', () => {
    const props: GraphEditorInfoPanelProps = {
        scenarioId: 's',
        versionId: 'v',
        name: 'Graph',
        createdAt: null,
        updatedAt: null,
        isPublished: false,
        autosaveStatus: AUTOSAVE_STATUS.IDLE,
        lastValidatedAt: null,
        onUpdateDefaultEdgeType: vi.fn(),
    };
    Reflect.set(props, 'autosaveStatus', 'unrecognized');
    const root = render(React.createElement(GraphEditorInfoPanel, props));
    const first = getAllByAttributes(root, { role: 'tab' })[0];
    const missingParent = vi.spyOn(first, 'parentElement', 'get').mockReturnValueOnce(null);
    const end = new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true });
    act(() => {
        fireEvent(first, end);
    });
    expect(missingParent).toHaveBeenCalled();
    expect(end.defaultPrevented).toBe(true);
    expect(getAllByAttributes(root, { role: 'tab' })[1].getAttribute('aria-selected')).toBe('true');
    const current = getAllByAttributes(root, { role: 'tab' })[1];
    const parent = current.parentElement;
    if (!parent) throw new Error('Missing information tab list');
    const missingTarget = vi.spyOn(parent, 'querySelector').mockReturnValueOnce(null);
    const home = new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true });
    act(() => {
        fireEvent(current, home);
    });
    expect(missingTarget).toHaveBeenCalled();
    expect(home.defaultPrevented).toBe(true);
    expect(getAllByTag(root, 'span').some((span) => directText(span).includes('—'))).toBe(true);
});

it('filters malformed JavaScript draft nodes without losing fallback labels or selection', () => {
    const tree = graph();
    tree.nodes.n1!.type = '';
    tree.nodes.n1!.prompt = '';
    Reflect.deleteProperty(tree.nodes.n1!, 'choices');
    tree.nodes.z = { id: 'z', type: '', prompt: '', choices: [{ id: 'find-me', label: '' }] };
    tree.nodes.a = { id: 'a', type: 'custom', prompt: '', choices: [] };
    const onNodeSearchChange = vi.fn();
    const onShowMiniMapChange = vi.fn();
    const props = {
        tree,
        nodeSearch: '',
        selection: { kind: null, id: null },
        showMiniMap: false,
        onNodeSearchChange,
        onNodeSelect: vi.fn(),
        onShowMiniMapChange,
    };
    const root = render(React.createElement(NodesPanel, props));
    expect(getAllByTag(root, 'p').map((p) => directText(p).join(''))).toEqual([
        '(empty)',
        '(empty)',
        '(empty)',
    ]);
    fireEvent.change(getByAttributes(root, { placeholder: 'Search nodes…' }), {
        target: { value: 'find-me' },
    });
    fireEvent.click(getByAttributes(root, { role: 'switch' }));
    expect(onNodeSearchChange).toHaveBeenCalledExactlyOnceWith('find-me');
    expect(onShowMiniMapChange).toHaveBeenCalledExactlyOnceWith(true);
    act(() =>
        renderer.rerender(React.createElement(NodesPanel, { ...props, nodeSearch: 'find-me' })),
    );
    expect(getAllByTag(root, 'p')).toHaveLength(1);
    const toggle = getByAttributes(root, { 'aria-expanded': true });
    act(() => fireEvent.click(toggle));
    expect(
        filterElements(root, (node) => node.getAttribute('aria-hidden') === 'true'),
    ).toHaveLength(1);
});

it('filters and selects issues without a recorded type or choice and owns its disclosure', () => {
    const tree = graph();
    tree.nodes.n1!.type = '';
    const issue = { severity: 'warning' as const, message: 'Fix this', node_id: 'n1' };
    const onSelectIssue = vi.fn();
    const onIssueSearchChange = vi.fn();
    const root = render(
        React.createElement(IssuesPanel, {
            tree,
            issues: [issue],
            issueSearch: 'unknown',
            lastValidatedAt: null,
            onSelectIssue,
            onIssueSearchChange,
            selection: { kind: 'node', id: 'n1' },
        }),
    );
    fireEvent.change(getByTag(root, 'input'), { target: { value: 'next' } });
    expect(onIssueSearchChange).toHaveBeenCalledExactlyOnceWith('next');
    fireEvent.click(getByAttributes(root, { 'aria-current': 'true' }));
    expect(onSelectIssue).toHaveBeenCalledExactlyOnceWith(issue);
    act(() => fireEvent.click(getByAttributes(root, { 'aria-expanded': true })));
    expect(getByAttributes(root, { 'aria-expanded': false })).toBeDefined();
});

it('required-node disclosure remains available for published nodes', () => {
    const tree = graph();
    const root = render(
        React.createElement(RequiredNodeCard, {
            tree,
            selectedNode: tree.nodes.n1!,
            isPublished: true,
            title: 'Required',
            typeHelperText: '',
            onUpdateSelectedNode: vi.fn(),
            onDeleteSelectedNode: vi.fn(),
        }),
    );
    expect(getByAttributes(root, { 'aria-label': 'Delete node' }).hasAttribute('disabled')).toBe(
        true,
    );
    act(() => fireEvent.click(getByAttributes(root, { 'aria-expanded': true })));
    expect(getByAttributes(root, { 'aria-expanded': false })).toBeDefined();
});

it('does not save the custom-type sentinel as a real node type', () => {
    const onUpdateSelectedNode = vi.fn();
    const root = render(
        React.createElement(NodeTypeField, {
            selectedNode: graph().nodes.n1!,
            isPublished: false,
            onUpdateSelectedNode,
            typeHelperText: '',
        }),
    );
    fireEvent.change(getByTag(root, 'select'), { target: { value: '__custom__' } });
    expect(onUpdateSelectedNode).not.toHaveBeenCalled();
});

it('renders custom-choice fallbacks and preserves unrelated choice labels', () => {
    const tree = graph();
    const onUpdateSelectedNode = vi.fn();
    const props = {
        tree,
        selectedNode: tree.nodes.n1!,
        choice: tree.nodes.n1!.choices![0]!,
        focusChoiceId: null,
        isPublished: false,
        canMoveUp: false,
        canMoveDown: false,
        usedChoiceTypeIds: new Set<string>(),
        onUpdateSelectedNode,
        onDeleteChoice: vi.fn(),
        onSetChoiceTarget: vi.fn(),
        onSetChoiceOutcome: vi.fn(),
        outcomeOptions: [],
        hideOutcomeField: true,
    };
    const root = render(React.createElement(ChoiceEditorCard, props));
    fireEvent.change(
        getAllByTag(root, 'input').find((input) => controlValue(input) === 'First')!,
        { target: { value: 'Updated' } },
    );
    expect(onUpdateSelectedNode).toHaveBeenCalledExactlyOnceWith({
        choices: [
            { id: 'c1', label: 'Updated' },
            { id: 'other', label: '' },
        ],
    });
    act(() =>
        renderer.rerender(
            React.createElement(ChoiceEditorCard, {
                ...props,
                choiceTypes: [],
                collapsible: true,
                choice: { id: 'blank', label: '' },
            }),
        ),
    );
    expect(
        getByTag(getByAttributes(root, { 'aria-expanded': true }), 'span').getAttribute('title'),
    ).toBe('blank');
    Reflect.deleteProperty(tree.nodes.n1!, 'choices');
    fireEvent.change(
        getAllByTag(root, 'input').find((input) => controlValue(input) === '')!,
        { target: { value: 'Ignored' } },
    );
    expect(onUpdateSelectedNode).toHaveBeenLastCalledWith({ choices: [] });
});

it('keeps a focused unconnected choice context and ignores missing choices', () => {
    const tree = graph();
    const onUpdateChoiceEdgeHints = vi.fn();
    const props = {
        tree,
        selectedNode: tree.nodes.n1!,
        onUpdateSelectedNode: vi.fn(),
        renderAppearanceFields: () => null,
        onUpdateChoiceEdgeHints,
    };
    const root = render(React.createElement(EdgesPanel, { ...props, focusChoiceId: 'c1' }));
    expect(
        getAllByTag(root, 'div').some((div) => directText(div).includes('(not connected)')),
    ).toBe(true);
    fireEvent.click(getByAttributes(root, { role: 'switch' }));
    expect(onUpdateChoiceEdgeHints).toHaveBeenCalledExactlyOnceWith('n1', 'c1', {
        showLabel: false,
    });
    act(() =>
        renderer.rerender(
            React.createElement(EdgesPanel, {
                ...props,
                selectedEdge: {
                    id: 't',
                    fromNodeId: 'n1',
                    fromChoiceId: 'missing',
                    toNodeId: END_NODE_ID,
                },
            }),
        ),
    );
    expect(getAllByTag(root, 'input')).toHaveLength(0);
});

it('accepts default toolbar entry IDs and inert dropdown entries without inventing callbacks', () => {
    const items: ToolbarItem[] = [
        { kind: TOOLBAR_ITEM_KIND.DROPDOWN, label: 'Actions', entries: [{ label: 'Unavailable' }] },
    ];
    const root = render(React.createElement(ToolbarPanel, { items }));
    const entry = getByAttributes(root, { role: 'menuitem' });
    expect(() => fireEvent.click(entry)).not.toThrow();
    expect(entry.isConnected).toBe(true);
});

it('shows restoring status only for the selected snapshot', () => {
    const root = render(
        React.createElement(DraftHistoryModal, {
            show: true,
            tree: graph(),
            loadingSnapshots: false,
            snapshots: [
                { id: 'snapshot', label: '', spec_hash: '', created_on: '2026-01-01T00:00:00Z' },
            ],
            restoringSnapshotId: 'snapshot',
            creatingSnapshot: false,
            onClose: vi.fn(),
            onCreateSnapshot: vi.fn(),
            onRestoreSnapshot: vi.fn(),
        }),
    );
    expect(
        getAllByTag(root, 'button')
            .find((button) => directText(button).includes('Restoring…'))!
            .hasAttribute('disabled'),
    ).toBe(true);
});

it('shows publication state and disables per-node deletion while keeping content readable', () => {
    const info = {
        scenarioId: 's',
        versionId: 'v',
        name: 'Published',
        createdAt: null,
        updatedAt: null,
        isPublished: true,
        autosaveStatus: AUTOSAVE_STATUS.SAVED,
        lastValidatedAt: null,
    };
    const root = render(React.createElement(GraphEditorInfoPanel, info));
    expect(
        getAllByTag(root, 'span').some((span) =>
            directText(span).includes('Published (read-only)'),
        ),
    ).toBe(true);
    act(() =>
        renderer.rerender(
            React.createElement(NodesPanel, {
                tree: graph(),
                nodeSearch: '',
                selection: { kind: null, id: null },
                showMiniMap: false,
                onNodeSearchChange: vi.fn(),
                onNodeSelect: vi.fn(),
                onShowMiniMapChange: vi.fn(),
                onDeleteNode: vi.fn(),
                isPublished: true,
            }),
        ),
    );
    expect(
        getByAttributes(renderer.container, { 'aria-label': 'Delete node n1' }).hasAttribute(
            'disabled',
        ),
    ).toBe(true);
});

it('keeps choice focus styling and sentinel selection independent of optional labels', () => {
    const tree = graph();
    tree.nodes.n1!.prompt = '';
    Reflect.deleteProperty(tree.nodes.n1!, 'prompt');
    const onSetChoiceType = vi.fn();
    const root = render(
        React.createElement(ChoiceEditorCard, {
            tree,
            selectedNode: tree.nodes.n1!,
            choice: tree.nodes.n1!.choices![0]!,
            focusChoiceId: 'c1',
            isPublished: false,
            canMoveUp: false,
            canMoveDown: false,
            usedChoiceTypeIds: new Set<string>(),
            onUpdateSelectedNode: vi.fn(),
            onDeleteChoice: vi.fn(),
            onSetChoiceTarget: vi.fn(),
            onSetChoiceOutcome: vi.fn(),
            onSetChoiceType,
            choiceTypes: [{ id: 'c1', label: 'First' }],
            outcomeOptions: [],
            hideOutcomeField: false,
        }),
    );
    const type = getByAttributes(root, { 'aria-label': 'Choice type for c1' });
    fireEvent.change(type, { target: { value: '' } });
    fireEvent.change(type, { target: { value: '__custom__' } });
    expect(onSetChoiceType).not.toHaveBeenCalled();
    expect(getByAttributes(root, { id: 'choice-editor-n1-c1' }).getAttribute('class')).toContain(
        'graph-editor-list__item--selected',
    );
    expect(
        getAllByTag(root, 'option').some((option) => directText(option).includes('prompt')),
    ).toBe(true);
});

it('owns appearance disclosure and renders a safe empty state for dangling edges', () => {
    const tree = graph();
    const props = {
        tree,
        selectedNode: tree.nodes.n1!,
        onUpdateSelectedNode: vi.fn(),
        renderAppearanceFields: () => React.createElement('span', null, 'Node fields'),
    };
    const root = render(React.createElement(EdgesPanel, props));
    act(() => fireEvent.click(getByAttributes(root, { 'aria-expanded': true })));
    expect(getByAttributes(root, { 'aria-expanded': false })).toBeDefined();
    expect(
        filterElements(root, (node) => node.getAttribute('aria-hidden') === 'true'),
    ).toHaveLength(1);
    act(() =>
        renderer.rerender(
            React.createElement(EdgesPanel, {
                ...props,
                selectedNode: null,
                selectedEdge: {
                    id: 'dangling',
                    fromNodeId: 'gone',
                    fromChoiceId: 'c1',
                    toNodeId: END_NODE_ID,
                },
            }),
        ),
    );
    expect(getAllByTag(root, 'em').map((em) => directText(em).join(''))).toEqual([
        'Select a node or edge to edit appearance.',
    ]);
});

it('forwards edge routing choices as semantic patches', () => {
    const onPatch = vi.fn();
    const root = render(
        React.createElement(ChoiceEdgeAppearanceFields, {
            choice: { id: 'c1', label: 'First' },
            onPatch,
        }),
    );
    fireEvent.change(getByTag(root, 'select'), { target: { value: 'step' } });
    expect(onPatch).toHaveBeenCalledExactlyOnceWith({ edgeType: 'step' });
});

import {
    getByTag,
    getAllByTag,
    getByAttributes,
    getAllByAttributes,
    filterElements,
    directText,
    controlValue,
} from '../domQueries';

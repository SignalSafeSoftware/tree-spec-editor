// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import NodesPanel from '../../src/panels/NodesPanel';
import type { EditorTree, GraphSelection } from '@signalsafe/tree-spec-editor-core';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

function createTree(): EditorTree {
    return {
        start_node: 'start',
        nodes: {
            start: {
                id: 'start',
                type: 'prompt',
                prompt: 'Review the suspicious message',
                choices: [
                    { id: 'investigate', label: 'Investigate the email' },
                    { id: 'escalate', label: 'Escalate to SOC' },
                ],
                position: { x: 0, y: 0 },
            },
            review: {
                id: 'review',
                type: 'email',
                prompt: 'Inspect the headers',
                choices: [{ id: 'send', label: 'Send screenshot' }],
                position: { x: 200, y: 50 },
            },
            empty_node: {
                id: 'empty_node',
                type: 'call',
                prompt: '',
                choices: [],
                position: { x: 400, y: 100 },
            },
        },
        transitions: [],
    };
}

const NO_SELECTION: GraphSelection = { kind: null, id: null };

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

function findNodeRows(root: HTMLElement) {
    return filterElements(
        root,
        (node) =>
            node.tagName.toLowerCase() === 'div' &&
            typeof node.getAttribute('class') === 'string' &&
            node.getAttribute('class').includes('graph-editor-list__item') &&
            !node.getAttribute('class').includes('graph-editor-list__item-action'),
    );
}

function findNodeSelectButtons(root: HTMLElement) {
    return filterElements(
        root,
        (node) =>
            node.tagName.toLowerCase() === 'button' &&
            typeof node.getAttribute('class') === 'string' &&
            node.getAttribute('class').includes('graph-editor-flex-grow-1'),
    );
}

describe('NodesPanel', () => {
    it.each(['', 'Host instructions'])(
        'can move the mini-map control elsewhere with tip %s',
        async (tipText) => {
            await act(async () => {
                renderer = renderDom(
                    React.createElement(NodesPanel, {
                        tree: createTree(),
                        nodeSearch: '',
                        selection: NO_SELECTION,
                        showMiniMap: true,
                        showMiniMapControl: false,
                        tipText,
                        onNodeSearchChange: vi.fn(),
                        onNodeSelect: vi.fn(),
                        onShowMiniMapChange: vi.fn(),
                    }),
                );
            });
            expect(
                getAllByAttributes(renderer!.container, { id: 'showMiniMapToggle' }),
            ).toHaveLength(0);
            expect(
                filterElements(
                    renderer!.container,
                    (node) =>
                        node.tagName.toLowerCase() === 'div' &&
                        String(node.getAttribute('class')).includes(
                            'graph-editor-card__footer--border-top',
                        ),
                ),
            ).toHaveLength(tipText ? 1 : 0);
        },
    );

    it('can display choice counts outside the node rows', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: '',
                    selection: NO_SELECTION,
                    showMiniMap: true,
                    showChoiceCount: false,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });
        expect(getAllByTag(renderer!.container, 'small')).toHaveLength(0);
        expect(findNodeRows(renderer!.container)).toHaveLength(3);
    });

    it.each([true, false])(
        'supports nested choice navigation with callbacks %s',
        async (callbacks) => {
            const selectNode = vi.fn(),
                selectChoice = vi.fn(),
                remove = vi.fn(),
                add = vi.fn();
            await act(async () => {
                renderer = renderDom(
                    React.createElement(NodesPanel, {
                        tree: createTree(),
                        nodeSearch: '',
                        selection: { kind: 'node', id: 'start' },
                        focusNodeId: 'start',
                        focusChoiceId: null,
                        nestedChoices: true,
                        showMiniMap: false,
                        onNodeSearchChange: vi.fn(),
                        onNodeSelect: selectNode,
                        onShowMiniMapChange: vi.fn(),
                        onReorderChoice: callbacks ? selectChoice : undefined,
                        onDuplicateNode: callbacks ? remove : undefined,
                        onChoiceSelect: callbacks ? selectChoice : undefined,
                        onDeleteNode: callbacks ? remove : undefined,
                        onAddChoice: add,
                    }),
                );
            });
            await act(async () =>
                fireEvent.click(getByAttributes(renderer!.container, { title: 'start' })),
            );
            expect(selectNode).toHaveBeenCalledWith('start');
            await act(async () =>
                fireEvent.click(getByAttributes(renderer!.container, { title: 'investigate' })),
            );
            if (callbacks) {
                expect(selectChoice).toHaveBeenCalledWith('start', 'investigate');
                await act(async () =>
                    fireEvent.keyDown(
                        getByAttributes(renderer!.container, {
                            'aria-label': 'Reorder choice investigate',
                        }),
                        { key: 'ArrowDown', preventDefault: vi.fn() },
                    ),
                );
                expect(selectChoice).toHaveBeenCalledWith('start', 'investigate', 1);
                await act(async () =>
                    fireEvent.click(
                        getByAttributes(renderer!.container, { 'aria-label': 'Delete node start' }),
                    ),
                );
                expect(remove).toHaveBeenCalledWith('start');
                await act(async () =>
                    fireEvent.click(
                        getByAttributes(renderer!.container, {
                            'aria-label': 'Duplicate node start',
                        }),
                    ),
                );
            }
        },
    );

    it('renders all nodes when the search field is empty', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: '',
                    selection: NO_SELECTION,
                    showMiniMap: true,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });

        expect(findNodeRows(renderer!.container)).toHaveLength(3);
    });

    it('filters nodes by prompt text', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: 'suspicious',
                    selection: NO_SELECTION,
                    showMiniMap: true,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });

        const rows = findNodeRows(renderer!.container);
        expect(rows).toHaveLength(1);
        const paragraphs = filterElements(
            rows[0],
            (n) => typeof n === 'object' && n.tagName.toLowerCase() === 'p',
        );
        const textChunks = paragraphs.map((p) => directText(p).join(''));
        expect(textChunks.some((t) => t.includes('Review the suspicious message'))).toBe(true);
    });

    it('filters nodes by node id, type, and choice text', async () => {
        const onSelect = vi.fn();
        // Note: 'email' matches the `review` node by type AND the `start` node by choice label
        // ("Investigate the email"), so the expected count is 2.
        const cases = [
            { query: 'empty_node', expectedCount: 1 },
            { query: 'email', expectedCount: 2 },
            { query: 'screenshot', expectedCount: 1 },
            { query: 'escalate', expectedCount: 1 },
        ];

        for (const { query, expectedCount } of cases) {
            await act(async () => {
                renderer = renderDom(
                    React.createElement(NodesPanel, {
                        tree: createTree(),
                        nodeSearch: query,
                        selection: NO_SELECTION,
                        showMiniMap: true,
                        onNodeSearchChange: vi.fn(),
                        onNodeSelect: onSelect,
                        onShowMiniMapChange: vi.fn(),
                    }),
                );
            });
            expect(findNodeRows(renderer!.container)).toHaveLength(expectedCount);
            renderer!.unmount();
            renderer = null;
        }
    });

    it('renders each node row header as id and type on one line', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: '',
                    selection: NO_SELECTION,
                    showMiniMap: true,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });

        const rows = findNodeRows(renderer!.container);
        expect(rows).toHaveLength(3);
        const titles = rows.map((row) => {
            const titled = filterElements(
                row,
                (n) =>
                    n.tagName.toLowerCase() === 'div' &&
                    typeof n.getAttribute('title') === 'string' &&
                    n.getAttribute('title').includes(', '),
            );
            expect(titled).toHaveLength(1);
            return String(titled[0].getAttribute('title'));
        });
        expect(new Set(titles)).toEqual(
            new Set(['start, prompt', 'review, email', 'empty_node, call']),
        );
    });

    it('calls onNodeSelect with the node id when a node row is clicked', async () => {
        const onNodeSelect = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: '',
                    selection: NO_SELECTION,
                    showMiniMap: true,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect,
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });

        const selectButtons = findNodeSelectButtons(renderer!.container);
        await act(async () => {
            fireEvent.click(selectButtons[0]);
        });
        expect(onNodeSelect).toHaveBeenCalledWith('start');
    });

    it('highlights the selected node with graph-editor-list__item--selected', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: '',
                    selection: { kind: 'node', id: 'review' },
                    showMiniMap: true,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });

        const rows = findNodeRows(renderer!.container);
        const classNames = rows.map((b) => String(b.getAttribute('class')));
        expect(
            classNames.filter((c) => c.includes('graph-editor-list__item--selected')),
        ).toHaveLength(1);
        expect(
            classNames.filter((c) => !c.includes('graph-editor-list__item--selected')),
        ).toHaveLength(2);
    });

    it('highlights focusNodeId when selection is an edge', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: '',
                    selection: { kind: 'edge', id: 'edge-1' },
                    focusNodeId: 'review',
                    showMiniMap: true,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });

        const rows = findNodeRows(renderer!.container);
        const classNames = rows.map((b) => String(b.getAttribute('class')));
        expect(
            classNames.filter((c) => c.includes('graph-editor-list__item--selected')),
        ).toHaveLength(1);
        expect(classNames.some((c) => c.includes('graph-editor-list__item--selected'))).toBe(true);
    });

    it('forwards search input changes to onNodeSearchChange', async () => {
        const onNodeSearchChange = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: '',
                    selection: NO_SELECTION,
                    showMiniMap: true,
                    onNodeSearchChange,
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });

        const inputs = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'input' &&
                typeof node.getAttribute('placeholder') === 'string' &&
                node.getAttribute('placeholder').includes('Search'),
        );
        expect(inputs.length).toBeGreaterThan(0);
        await act(async () => {
            fireEvent.change(inputs[0], { target: { value: 'email' } });
        });
        expect(onNodeSearchChange).toHaveBeenCalledWith('email');
    });

    it('forwards minimap toggle changes to onShowMiniMapChange', async () => {
        const onShowMiniMapChange = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: '',
                    selection: NO_SELECTION,
                    showMiniMap: true,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange,
                }),
            );
        });

        const checkInputs = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'input' && node.getAttribute('type') === 'checkbox',
        );
        expect(checkInputs.length).toBeGreaterThan(0);
        await act(async () => {
            fireEvent.click(checkInputs[0]);
        });
        expect(onShowMiniMapChange).toHaveBeenCalledWith(false);
    });

    it('fires onAddNode when the Nodes header add control is activated', async () => {
        const onAddNode = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: '',
                    selection: NO_SELECTION,
                    showMiniMap: true,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                    onAddNode,
                }),
            );
        });

        const addButtons = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'button' &&
                node.getAttribute('aria-label') === 'Add node',
        );
        expect(addButtons).toHaveLength(1);
        await act(async () => {
            fireEvent.click(addButtons[0]);
        });
        expect(onAddNode).toHaveBeenCalledTimes(1);
    });

    it('calls onDeleteNode with the node id when the row delete control is clicked', async () => {
        const onNodeSelect = vi.fn();
        const onDeleteNode = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: '',
                    selection: NO_SELECTION,
                    showMiniMap: true,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect,
                    onShowMiniMapChange: vi.fn(),
                    onDeleteNode,
                }),
            );
        });

        const deleteButtons = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'button' &&
                node.getAttribute('aria-label') === 'Delete node review',
        );
        expect(deleteButtons).toHaveLength(1);
        await act(async () => {
            fireEvent.click(deleteButtons[0], { stopPropagation: vi.fn() });
        });
        expect(onDeleteNode).toHaveBeenCalledWith('review');
        expect(onNodeSelect).not.toHaveBeenCalled();
    });

    it('shows the empty-search message when no nodes match the query', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree: createTree(),
                    nodeSearch: 'does-not-match-any-node',
                    selection: NO_SELECTION,
                    showMiniMap: true,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });

        const emptyMessage = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'div' &&
                directText(node).includes('No matching nodes.'),
        );
        expect(emptyMessage).toHaveLength(1);
        expect(findNodeRows(renderer!.container)).toHaveLength(1);
    });

    it('sorts unknown node types alphabetically when they share the same preset rank', async () => {
        const tree: EditorTree = {
            start_node: 'z_custom',
            nodes: {
                z_custom: {
                    id: 'z_custom',
                    type: 'zebra_custom',
                    prompt: 'Z',
                    choices: [],
                    position: { x: 0, y: 0 },
                },
                a_custom: {
                    id: 'a_custom',
                    type: 'alpha_custom',
                    prompt: 'A',
                    choices: [],
                    position: { x: 100, y: 0 },
                },
            },
            transitions: [],
        };

        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree,
                    nodeSearch: '',
                    selection: NO_SELECTION,
                    showMiniMap: false,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });

        const selectButtons = findNodeSelectButtons(renderer!.container);
        const orderedIds = findNodeRows(renderer!.container).map((row) => {
            const titled = filterElements(
                row,
                (node) =>
                    typeof node.getAttribute('title') === 'string' &&
                    node.getAttribute('title').includes(', '),
            );
            expect(titled).toHaveLength(1);
            return String(titled[0].getAttribute('title')).split(',')[0].trim();
        });
        expect(orderedIds).toEqual(['a_custom', 'z_custom']);
        expect(selectButtons).toHaveLength(2);
    });

    it('breaks ties by node id when unknown types match', async () => {
        const tree: EditorTree = {
            start_node: 'node_b',
            nodes: {
                node_b: {
                    id: 'node_b',
                    type: 'shared_custom',
                    prompt: 'B',
                    choices: [],
                    position: { x: 0, y: 0 },
                },
                node_a: {
                    id: 'node_a',
                    type: 'shared_custom',
                    prompt: 'A',
                    choices: [],
                    position: { x: 100, y: 0 },
                },
            },
            transitions: [],
        };

        await act(async () => {
            renderer = renderDom(
                React.createElement(NodesPanel, {
                    tree,
                    nodeSearch: '',
                    selection: NO_SELECTION,
                    showMiniMap: false,
                    onNodeSearchChange: vi.fn(),
                    onNodeSelect: vi.fn(),
                    onShowMiniMapChange: vi.fn(),
                }),
            );
        });

        const orderedIds = findNodeRows(renderer!.container).map((row) => {
            const titled = filterElements(
                row,
                (node) =>
                    typeof node.getAttribute('title') === 'string' &&
                    node.getAttribute('title').includes(', '),
            );
            return String(titled[0].getAttribute('title')).split(',')[0].trim();
        });
        expect(orderedIds).toEqual(['node_a', 'node_b']);
    });
});

import {
    getAllByTag,
    getByAttributes,
    getAllByAttributes,
    filterElements,
    directText,
} from '../domQueries';

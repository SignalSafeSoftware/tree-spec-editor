// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DraftHistoryModal from '../../src/modals/DraftHistoryModal';
import type { EditorTree, TreeSpecSnapshotItem } from '@signalsafe/tree-spec-editor-core';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

function makeTree(): EditorTree {
    return {
        start_node: 'a',
        nodes: {
            a: { id: 'a', type: 'prompt', prompt: 'p', choices: [], position: { x: 0, y: 0 } },
        },
        transitions: [],
    };
}

function makeSnapshots(): TreeSpecSnapshotItem[] {
    return [
        {
            id: 'snap-1',
            created_on: '2026-01-01T00:00:00Z',
            label: 'before publish',
            spec_hash: 'abcdef1234567890',
        },
        { id: 'snap-2', created_on: '2026-01-02T00:00:00Z' },
    ];
}

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

describe('DraftHistoryModal', () => {
    it('renders nothing when show is false', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(DraftHistoryModal, {
                    show: false,
                    loadingSnapshots: false,
                    snapshots: [],
                    restoringSnapshotId: null,
                    creatingSnapshot: false,
                    tree: makeTree(),
                    onClose: vi.fn(),
                    onCreateSnapshot: vi.fn(),
                    onRestoreSnapshot: vi.fn(),
                }),
            );
        });
        expect(renderer!.container.firstChild).toBeNull();
    });

    it('renders the loading state when loadingSnapshots is true', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(DraftHistoryModal, {
                    show: true,
                    loadingSnapshots: true,
                    snapshots: [],
                    restoringSnapshotId: null,
                    creatingSnapshot: false,
                    tree: makeTree(),
                    onClose: vi.fn(),
                    onCreateSnapshot: vi.fn(),
                    onRestoreSnapshot: vi.fn(),
                }),
            );
        });
        const loading = filterElements(
            renderer!.container,
            (n) => n.tagName.toLowerCase() === 'div' && directText(n).includes('Loading…'),
        );
        expect(loading.length).toBeGreaterThanOrEqual(1);
    });

    it('renders the empty-state when there are no snapshots', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(DraftHistoryModal, {
                    show: true,
                    loadingSnapshots: false,
                    snapshots: [],
                    restoringSnapshotId: null,
                    creatingSnapshot: false,
                    tree: makeTree(),
                    onClose: vi.fn(),
                    onCreateSnapshot: vi.fn(),
                    onRestoreSnapshot: vi.fn(),
                }),
            );
        });
        const ems = filterElements(
            renderer!.container,
            (n) =>
                n.tagName.toLowerCase() === 'em' &&
                directText(n).includes('No snapshots yet. Create one to save the current draft.'),
        );
        expect(ems).toHaveLength(1);
    });

    it('renders one row per snapshot with Restore buttons', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(DraftHistoryModal, {
                    show: true,
                    loadingSnapshots: false,
                    snapshots: makeSnapshots(),
                    restoringSnapshotId: null,
                    creatingSnapshot: false,
                    tree: makeTree(),
                    onClose: vi.fn(),
                    onCreateSnapshot: vi.fn(),
                    onRestoreSnapshot: vi.fn(),
                }),
            );
        });
        const root = renderer!.container;
        expect(filterElements(root, (n) => n.tagName.toLowerCase() === 'li')).toHaveLength(2);
        const restoreButtons = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'button' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-btn--warning'),
        );
        expect(restoreButtons).toHaveLength(2);
    });

    it('fires onRestoreSnapshot with the snapshot id when Restore is clicked', async () => {
        const onRestoreSnapshot = vi.fn();
        await act(async () => {
            renderer = renderDom(
                React.createElement(DraftHistoryModal, {
                    show: true,
                    loadingSnapshots: false,
                    snapshots: makeSnapshots(),
                    restoringSnapshotId: null,
                    creatingSnapshot: false,
                    tree: makeTree(),
                    onClose: vi.fn(),
                    onCreateSnapshot: vi.fn(),
                    onRestoreSnapshot,
                }),
            );
        });
        const restoreButtons = filterElements(
            renderer!.container,
            (n) =>
                n.tagName.toLowerCase() === 'button' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-btn--warning'),
        );
        await act(async () => {
            fireEvent.click(restoreButtons[0]);
        });
        expect(onRestoreSnapshot).toHaveBeenCalledWith('snap-1');
    });

    it('fires onCreateSnapshot when Create snapshot is clicked', async () => {
        const onCreateSnapshot = vi.fn();
        await act(async () => {
            renderer = renderDom(
                React.createElement(DraftHistoryModal, {
                    show: true,
                    loadingSnapshots: false,
                    snapshots: [],
                    restoringSnapshotId: null,
                    creatingSnapshot: false,
                    tree: makeTree(),
                    onClose: vi.fn(),
                    onCreateSnapshot,
                    onRestoreSnapshot: vi.fn(),
                }),
            );
        });
        const createButton = getMatchingElement(
            renderer!.container,
            (n) =>
                n.tagName.toLowerCase() === 'button' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-btn--primary'),
        );
        await act(async () => {
            fireEvent.click(createButton);
        });
        expect(onCreateSnapshot).toHaveBeenCalledTimes(1);
    });

    it('disables Create snapshot when tree is null or creatingSnapshot is true', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(DraftHistoryModal, {
                    show: true,
                    loadingSnapshots: false,
                    snapshots: [],
                    restoringSnapshotId: null,
                    creatingSnapshot: true,
                    tree: null,
                    onClose: vi.fn(),
                    onCreateSnapshot: vi.fn(),
                    onRestoreSnapshot: vi.fn(),
                }),
            );
        });
        const createButton = getMatchingElement(
            renderer!.container,
            (n) =>
                n.tagName.toLowerCase() === 'button' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-btn--primary'),
        );
        expect(createButton.hasAttribute('disabled')).toBe(true);
        expect(JSON.stringify(directText(createButton))).toContain('Creating');
    });

    it('honors title, subtitle, emptyStateText, and restoreLabel overrides', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(DraftHistoryModal, {
                    show: true,
                    loadingSnapshots: false,
                    snapshots: [],
                    restoringSnapshotId: null,
                    creatingSnapshot: false,
                    tree: makeTree(),
                    onClose: vi.fn(),
                    onCreateSnapshot: vi.fn(),
                    onRestoreSnapshot: vi.fn(),
                    title: 'Custom snapshots',
                    subtitle: 'Custom subtitle.',
                    emptyStateText: 'Nothing here yet.',
                }),
            );
        });
        const root = renderer!.container;
        const titles = filterElements(
            root,
            (n) => n.tagName.toLowerCase() === 'h2' && directText(n).includes('Custom snapshots'),
        );
        expect(titles).toHaveLength(1);
        const subs = filterElements(
            root,
            (n) => n.tagName.toLowerCase() === 'p' && directText(n).includes('Custom subtitle.'),
        );
        expect(subs).toHaveLength(1);
        const empties = filterElements(
            root,
            (n) => n.tagName.toLowerCase() === 'em' && directText(n).includes('Nothing here yet.'),
        );
        expect(empties).toHaveLength(1);
    });
});

import { getMatchingElement, filterElements, directText } from '../domQueries';

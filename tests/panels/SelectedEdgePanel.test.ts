// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SelectedEdgePanel from '../../src/panels/SelectedEdgePanel';
import { END_NODE_ID, type EditorTransition } from '@signalsafe/tree-spec-editor-core';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

function makeEdge(): EditorTransition {
    return {
        id: 't1',
        fromNodeId: 'start',
        fromChoiceId: 'escalate',
        toNodeId: END_NODE_ID,
        outcome: 'safe',
    };
}

describe('SelectedEdgePanel', () => {
    it('renders nothing when no edge is selected', async () => {
        await act(async () => {
            renderer = renderDom(React.createElement(SelectedEdgePanel, { selectedEdge: null }));
        });
        expect(renderer!.container.firstChild).toBeNull();
    });

    it('renders the default details line when an edge is selected', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(SelectedEdgePanel, { selectedEdge: makeEdge() }),
            );
        });
        const root = renderer!.container;
        const titles = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'div' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-text--bold') &&
                directText(n).includes('Selected Edge'),
        );
        expect(titles).toHaveLength(1);

        const detailContainers = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'div' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-muted') &&
                n.getAttribute('class').includes('graph-editor-text--sm'),
        );
        expect(detailContainers).toHaveLength(1);
        expect(
            filterElements(detailContainers[0], (n) => n.tagName.toLowerCase() === 'button'),
        ).toHaveLength(0);
        const detailJson = renderer!.container.textContent;
        expect(detailJson).toContain('start');
        expect(detailJson).toContain('escalate');
        expect(detailJson).toContain(END_NODE_ID);
    });

    it('calls onNodeSelect when a node id link is clicked', async () => {
        const onNodeSelect = vi.fn();
        await act(async () => {
            renderer = renderDom(
                React.createElement(SelectedEdgePanel, {
                    selectedEdge: makeEdge(),
                    onNodeSelect,
                }),
            );
        });

        const root = renderer!.container;
        const fromLink = filterElements(
            root,
            (n) => n.tagName.toLowerCase() === 'button' && directText(n).includes('start'),
        );
        expect(fromLink).toHaveLength(1);

        await act(async () => {
            fireEvent.click(fromLink[0]);
        });
        expect(onNodeSelect).toHaveBeenCalledWith('start');
    });

    it('uses a custom title and renderDetails when provided', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(SelectedEdgePanel, {
                    selectedEdge: makeEdge(),
                    title: 'Edge Details',
                    renderDetails: (edge: EditorTransition) =>
                        React.createElement('span', { 'data-testid': 'custom-details' }, edge.id),
                }),
            );
        });

        const root = renderer!.container;
        const titles = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'div' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-text--bold') &&
                directText(n).includes('Edge Details'),
        );
        expect(titles).toHaveLength(1);
        const customDetail = getByAttributes(root, { 'data-testid': 'custom-details' });
        expect(customDetail).toBeTruthy();
        expect(JSON.stringify(directText(customDetail))).toContain('t1');
    });
});

import { getByAttributes, filterElements, directText } from '../domQueries';

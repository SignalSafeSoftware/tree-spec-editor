// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import PublishReviewModal from '../../src/modals/PublishReviewModal';
import type { EditorTree } from '@signalsafe/tree-spec-editor-core';

import { collectBootstrapViolations } from '../bootstrapClassDenylist';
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

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

describe('modal dialog behavior', () => {
    it('PublishReviewModal renders a native dialog with graph-editor modal hooks', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(PublishReviewModal, {
                    show: true,
                    tree: makeTree(),
                    baselineTree: null,
                    issues: [],
                    publishing: false,
                    onClose: vi.fn(),
                    onPublish: vi.fn(),
                    computeDiffSummary: () => ({ lines: [], hasChanges: false }),
                }),
            );
        });

        const dialog = getMatchingElement(
            renderer!.container,
            (node) => node.tagName.toLowerCase() === 'dialog' && node.hasAttribute('open') === true,
        );
        expect(dialog).toBeTruthy();
        expect(String(dialog.getAttribute('class'))).toContain('graph-editor-modal');
        expect(collectBootstrapViolations(renderer!.container)).toEqual([]);
    });

    it('PublishReviewModal forwards close and publish actions', async () => {
        const onClose = vi.fn();
        const onPublish = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(PublishReviewModal, {
                    show: true,
                    tree: makeTree(),
                    baselineTree: null,
                    issues: [],
                    publishing: false,
                    onClose,
                    onPublish,
                    computeDiffSummary: () => ({ lines: ['+ change'], hasChanges: true }),
                }),
            );
        });

        const buttons = filterElements(
            renderer!.container,
            (node) => node.tagName.toLowerCase() === 'button',
        );
        const cancel = buttons.find((button) => button.textContent === 'Cancel');
        const publish = buttons.find((button) => button.textContent === 'Publish now');
        expect(cancel).toBeTruthy();
        expect(publish).toBeTruthy();

        await act(async () => {
            fireEvent.click(cancel!);
            fireEvent.click(publish!);
        });
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onPublish).toHaveBeenCalledTimes(1);
    });
});

import { getMatchingElement, filterElements } from '../domQueries';

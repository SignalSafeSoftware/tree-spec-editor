// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PublishReviewModal from '../../src/modals/PublishReviewModal';
import type { EditorTree } from '@signalsafe/tree-spec-editor-core';
import type { TreeSpecIssue } from '@signalsafe/tree-spec';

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

const noChangeDiff = () => ({ lines: [], hasChanges: false });
const diffWithLines = () => ({ lines: ['+ added node x', '~ changed prompt'], hasChanges: true });

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

describe('PublishReviewModal', () => {
    it('renders nothing when show is false', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(PublishReviewModal, {
                    show: false,
                    tree: makeTree(),
                    baselineTree: null,
                    issues: [],
                    publishing: false,
                    onClose: vi.fn(),
                    onPublish: vi.fn(),
                    computeDiffSummary: noChangeDiff,
                }),
            );
        });
        expect(renderer!.container.firstChild).toBeNull();
    });

    it('renders default title and lists diff summary lines from computeDiffSummary', async () => {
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
                    computeDiffSummary: diffWithLines,
                }),
            );
        });
        const root = renderer!.container;
        const titles = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'h2' &&
                directText(n).includes('Review changes before publishing'),
        );
        expect(titles).toHaveLength(1);
        const listItems = filterElements(root, (n) => n.tagName.toLowerCase() === 'li');
        expect(listItems).toHaveLength(2);
    });

    it('shows the validation-error alert and disables Publish when an error issue exists', async () => {
        const issues: TreeSpecIssue[] = [{ severity: 'error', message: 'bad' }];
        await act(async () => {
            renderer = renderDom(
                React.createElement(PublishReviewModal, {
                    show: true,
                    tree: makeTree(),
                    baselineTree: null,
                    issues,
                    publishing: false,
                    onClose: vi.fn(),
                    onPublish: vi.fn(),
                    computeDiffSummary: noChangeDiff,
                }),
            );
        });
        const root = renderer!.container;
        const alerts = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'div' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-alert--danger'),
        );
        expect(alerts).toHaveLength(1);
        const publishButton = getMatchingElement(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'button' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-btn--success'),
        );
        expect(publishButton.hasAttribute('disabled')).toBe(true);
    });

    it('fires onPublish when no errors and the Publish button is clicked', async () => {
        const onPublish = vi.fn();
        await act(async () => {
            renderer = renderDom(
                React.createElement(PublishReviewModal, {
                    show: true,
                    tree: makeTree(),
                    baselineTree: null,
                    issues: [],
                    publishing: false,
                    onClose: vi.fn(),
                    onPublish,
                    computeDiffSummary: noChangeDiff,
                }),
            );
        });
        const publishButton = getMatchingElement(
            renderer!.container,
            (n) =>
                n.tagName.toLowerCase() === 'button' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-btn--success'),
        );
        expect(publishButton.hasAttribute('disabled')).toBe(false);
        await act(async () => {
            fireEvent.click(publishButton);
        });
        expect(onPublish).toHaveBeenCalledTimes(1);
    });

    it('disables Publish and uses publishingLabel while publishing', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(PublishReviewModal, {
                    show: true,
                    tree: makeTree(),
                    baselineTree: null,
                    issues: [],
                    publishing: true,
                    onClose: vi.fn(),
                    onPublish: vi.fn(),
                    computeDiffSummary: noChangeDiff,
                }),
            );
        });
        const publishButton = getMatchingElement(
            renderer!.container,
            (n) =>
                n.tagName.toLowerCase() === 'button' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-btn--success'),
        );
        expect(publishButton.hasAttribute('disabled')).toBe(true);
        const buttonText = JSON.stringify(directText(publishButton));
        expect(buttonText).toContain('Publishing');
    });

    it('honors custom title, summaryText, and publishLabel overrides', async () => {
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
                    computeDiffSummary: noChangeDiff,
                    title: 'Confirm release',
                    summaryText: 'This release will be permanent.',
                    publishLabel: 'Release now',
                }),
            );
        });
        const root = renderer!.container;
        const titles = filterElements(
            root,
            (n) => n.tagName.toLowerCase() === 'h2' && directText(n).includes('Confirm release'),
        );
        expect(titles).toHaveLength(1);
        const summary = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'div' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-alert--info') &&
                directText(n).includes('This release will be permanent.'),
        );
        expect(summary).toHaveLength(1);
        const releaseButton = getMatchingElement(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'button' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-btn--success') &&
                directText(n).includes('Release now'),
        );
        expect(releaseButton).toBeTruthy();
    });
});

import { getMatchingElement, filterElements, directText } from '../domQueries';

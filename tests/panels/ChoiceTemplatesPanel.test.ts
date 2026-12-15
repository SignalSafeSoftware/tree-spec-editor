// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ChoiceTemplatesPanel, {
    type ChoiceTemplateItem,
} from '../../src/panels/ChoiceTemplatesPanel';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

const templates: ChoiceTemplateItem[] = [
    { id: 'yes_no', label: 'Yes / No', choices: [{ label: 'Yes' }, { label: 'No' }] },
    { id: 'scale', label: '1–5 scale', choices: [{ label: '1' }, { label: '5' }] },
];

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

function findCollapseButton(root: HTMLElement) {
    return filterElements(
        root,
        (node) =>
            node.tagName.toLowerCase() === 'button' &&
            node.getAttribute('aria-label') === 'Collapse panel',
    )[0];
}

function findTemplateButtons(root: HTMLElement) {
    return filterElements(
        root,
        (node) =>
            node.tagName.toLowerCase() === 'button' &&
            typeof node.getAttribute('class') === 'string' &&
            node.getAttribute('class').includes('graph-editor-btn--neutral') &&
            node.getAttribute('title') != null,
    );
}

describe('ChoiceTemplatesPanel', () => {
    it('shows a message when no node is selected', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(ChoiceTemplatesPanel, {
                    templates,
                    selectedNodeId: null,
                    onApplyTemplate: vi.fn(),
                }),
            );
        });

        const message = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'p' &&
                directText(node).includes('Select a node to add preset choices.'),
        );
        expect(message).toHaveLength(1);
    });

    it('renders template buttons and calls onApplyTemplate when clicked', async () => {
        const onApplyTemplate = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(ChoiceTemplatesPanel, {
                    templates,
                    selectedNodeId: 'start',
                    onApplyTemplate,
                }),
            );
        });

        const buttons = findTemplateButtons(renderer!.container);
        expect(buttons).toHaveLength(2);
        expect(buttons[0].getAttribute('title')).toBe('Yes · No');
        expect(buttons[1].getAttribute('title')).toBe('1 · 5');

        await act(async () => {
            fireEvent.click(buttons[0]);
        });
        expect(onApplyTemplate).toHaveBeenCalledWith(templates[0]);
    });

    it('disables template buttons when published', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(ChoiceTemplatesPanel, {
                    templates,
                    selectedNodeId: 'start',
                    isPublished: true,
                    onApplyTemplate: vi.fn(),
                }),
            );
        });

        const buttons = findTemplateButtons(renderer!.container);
        expect(buttons.every((button) => button.hasAttribute('disabled') === true)).toBe(true);
    });

    it('hides the panel body when collapse is toggled', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(ChoiceTemplatesPanel, {
                    templates,
                    selectedNodeId: 'start',
                    onApplyTemplate: vi.fn(),
                }),
            );
        });

        const body = filterElements(
            renderer!.container,
            (node) =>
                typeof node.getAttribute('class') === 'string' &&
                node.getAttribute('class').includes('graph-editor-card__body'),
        )[0];
        expect(body.getAttribute('class')).not.toContain('graph-editor-hidden');
        expect(body.getAttribute('aria-hidden')).toBe('false');

        await act(async () => {
            fireEvent.click(findCollapseButton(renderer!.container));
        });

        expect(body.getAttribute('class')).toContain('graph-editor-hidden');
        expect(body.getAttribute('aria-hidden')).toBe('true');
    });
});

import { filterElements, directText } from '../domQueries';

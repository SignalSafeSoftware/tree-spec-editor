// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTOSAVE_STATUS } from '@signalsafe/tree-spec-editor-core';
import GraphEditorInfoPanel from '../../src/panels/GraphEditorInfoPanel';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

describe('GraphEditorInfoPanel', () => {
    it('renders scenario, version, name, and timestamps', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(GraphEditorInfoPanel, {
                    scenarioId: 'sc-1',
                    versionId: 'ver-2',
                    name: 'Phishing intro',
                    createdAt: '2024-06-01T12:00:00.000Z',
                    updatedAt: '2024-06-02T15:30:00.000Z',
                    isPublished: false,
                    autosaveStatus: AUTOSAVE_STATUS.SAVED,
                    lastValidatedAt: '2024-06-01T08:00:00.000Z',
                }),
            );
        });

        const text = renderer!.container.textContent;
        expect(text).toContain('sc-1');
        expect(text).toContain('ver-2');
        expect(text).toContain('Phishing intro');
        expect(text).toContain('Validated');
    });

    it('shows em dash for missing timestamps', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(GraphEditorInfoPanel, {
                    scenarioId: 'a',
                    versionId: 'b',
                    name: 'n',
                    createdAt: null,
                    updatedAt: null,
                    isPublished: false,
                    autosaveStatus: AUTOSAVE_STATUS.IDLE,
                    lastValidatedAt: null,
                }),
            );
        });

        const text = renderer!.container.textContent;
        expect(text).toContain('—');
        expect(text).toContain('Not validated');
    });

    it('renders optional node and transition counts in the property table', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(GraphEditorInfoPanel, {
                    scenarioId: 'sc-1',
                    versionId: 'ver-2',
                    name: 'Phishing intro',
                    createdAt: null,
                    updatedAt: null,
                    isPublished: false,
                    autosaveStatus: AUTOSAVE_STATUS.IDLE,
                    lastValidatedAt: null,
                    nodeCount: 17,
                    transitionCount: 74,
                }),
            );
        });

        const text = renderer!.container.textContent;
        expect(text).toContain('Nodes');
        expect(text).toContain('17');
        expect(text).toContain('Transitions');
        expect(text).toContain('74');
    });

    it('renders global default edge type when update callback is provided', async () => {
        const onUpdateDefaultEdgeType = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(GraphEditorInfoPanel, {
                    scenarioId: 'sc-1',
                    versionId: 'ver-2',
                    name: 'Phishing intro',
                    createdAt: null,
                    updatedAt: null,
                    isPublished: false,
                    autosaveStatus: AUTOSAVE_STATUS.IDLE,
                    lastValidatedAt: null,
                    defaultEdgeType: 'smoothstep',
                    onUpdateDefaultEdgeType,
                }),
            );
        });

        const text = renderer!.container.textContent;
        expect(text).toContain('Scenario default edge type');
        expect(text).toContain('Global');

        const defaultSelect = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'select' && controlValue(node) === 'smoothstep',
        )[0];
        await act(async () => {
            fireEvent.change(defaultSelect, { target: { value: 'step' } });
        });
        expect(onUpdateDefaultEdgeType).toHaveBeenCalledWith('step');
    });
    it('retains the chosen tab when collapsing and reopening the content', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(GraphEditorInfoPanel, {
                    scenarioId: 'sc-1',
                    versionId: 'v-1',
                    name: 'Example',
                    createdAt: null,
                    updatedAt: null,
                    isPublished: false,
                    autosaveStatus: AUTOSAVE_STATUS.IDLE,
                    lastValidatedAt: null,
                    onUpdateDefaultEdgeType: vi.fn(),
                }),
            );
        });
        const global = () => getAllByAttributes(renderer!.container, { role: 'tab' })[1];
        await act(async () => fireEvent.click(global()));
        expect(global().getAttribute('aria-selected')).toBe('true');
        const toggle = () =>
            filterElements(
                renderer!.container,
                (node) =>
                    node.tagName.toLowerCase() === 'button' &&
                    node.getAttribute('aria-expanded') !== null,
            )[0];
        await act(async () => fireEvent.click(toggle()));
        expect(toggle().getAttribute('aria-expanded')).toBe('false');
        expect(global().getAttribute('aria-selected')).toBe('true');
        await act(async () => fireEvent.click(toggle()));
        expect(toggle().getAttribute('aria-expanded')).toBe('true');
        expect(global().getAttribute('aria-selected')).toBe('true');
    });
});

import { getAllByAttributes, filterElements, controlValue } from '../domQueries';

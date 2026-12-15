// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ToolbarPanel, { type ToolbarItem } from '../../src/panels/ToolbarPanel';

import { collectBootstrapViolations } from '../bootstrapClassDenylist';
import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

describe('ToolbarPanel graph-editor hooks', () => {
    let renderer: RenderResult | null = null;

    afterEach(() => {
        renderer?.unmount();
        renderer = null;
    });

    it('uses graph-editor toolbar and button hooks without Bootstrap classes', async () => {
        const items: ToolbarItem[] = [
            { kind: 'button', id: 'save', label: 'Save', onClick: vi.fn(), variant: 'primary' },
            {
                kind: 'dropdown',
                id: 'add',
                label: 'Add',
                variant: 'neutral',
                entries: [{ id: 'prompt', label: 'Prompt', onClick: vi.fn() }],
            },
        ];

        await act(async () => {
            renderer = renderDom(React.createElement(ToolbarPanel, { items }));
        });

        expect(collectBootstrapViolations(renderer!.container)).toEqual([]);
        expect(
            filterElements(
                renderer!.container,
                (node) =>
                    typeof node.getAttribute('class') === 'string' &&
                    node.getAttribute('class').includes('graph-editor-toolbar'),
            ).length,
        ).toBeGreaterThan(0);
        expect(
            filterElements(
                renderer!.container,
                (node) =>
                    typeof node.getAttribute('class') === 'string' &&
                    node.getAttribute('class').includes('graph-editor-btn--primary'),
            ).length,
        ).toBeGreaterThan(0);
    });
});

import { filterElements } from '../domQueries';

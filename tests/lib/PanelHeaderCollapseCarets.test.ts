// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PanelHeaderCollapseCarets from '../../src/lib/PanelHeaderCollapseCarets';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

describe('PanelHeaderCollapseCarets', () => {
    it('renders caret-up when expanded and toggles on click', async () => {
        const onToggle = vi.fn();
        await act(async () => {
            renderer = renderDom(
                React.createElement(PanelHeaderCollapseCarets, { expanded: true, onToggle }),
            );
        });

        const button = getByTag(renderer!.container, 'button');
        expect(directText(button)).toContain('▲');

        await act(async () => {
            fireEvent.click(button, { preventDefault: vi.fn(), stopPropagation: vi.fn() });
        });
        expect(onToggle).toHaveBeenCalledTimes(1);
    });

    it('renders caret-down when collapsed', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(PanelHeaderCollapseCarets, {
                    expanded: false,
                    onToggle: vi.fn(),
                }),
            );
        });

        const button = getByTag(renderer!.container, 'button');
        expect(directText(button)).toContain('▼');
    });
});

import { getByTag, directText } from '../domQueries';

// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ChoiceEdgeAppearanceFields from '../../src/panels/ChoiceEdgeAppearanceFields';
import { DEFAULT_CANVAS_EDGE_STROKE, type EditorChoice } from '@signalsafe/tree-spec-editor-core';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

function makeChoice(overrides: Partial<EditorChoice> = {}): EditorChoice {
    return {
        id: 'verify',
        label: 'Verify',
        ...overrides,
    };
}

describe('ChoiceEdgeAppearanceFields', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('uses DEFAULT_CANVAS_EDGE_STROKE for unset stroke color display', async () => {
        let renderer: RenderResult | null = null;
        await act(async () => {
            renderer = renderDom(
                React.createElement(ChoiceEdgeAppearanceFields, {
                    choice: makeChoice(),
                    onPatch: vi.fn(),
                }),
            );
        });

        const colorInput = getByAttributes(renderer!.container, { type: 'color' });
        expect(controlValue(colorInput)).toBe(DEFAULT_CANVAS_EDGE_STROKE);
    });

    it('shows stored stroke color when set in render_hints', async () => {
        let renderer: RenderResult | null = null;
        await act(async () => {
            renderer = renderDom(
                React.createElement(ChoiceEdgeAppearanceFields, {
                    choice: makeChoice({
                        render_hints: { editor: { strokeColor: '#ff0000' } },
                    }),
                    onPatch: vi.fn(),
                }),
            );
        });

        const colorInput = getByAttributes(renderer!.container, { type: 'color' });
        expect(controlValue(colorInput)).toBe('#ff0000');
    });

    it('patches strokeColor when the color input changes', async () => {
        const onPatch = vi.fn();
        let renderer: RenderResult | null = null;

        await act(async () => {
            renderer = renderDom(
                React.createElement(ChoiceEdgeAppearanceFields, {
                    choice: makeChoice(),
                    onPatch,
                }),
            );
        });

        const colorInput = getByAttributes(renderer!.container, { type: 'color' });
        await act(async () => {
            fireEvent.change(colorInput, { target: { value: '#aabbcc' } });
        });
        expect(onPatch).toHaveBeenCalledWith({ strokeColor: '#aabbcc' });
    });

    it('clears strokeColor when reset is clicked', async () => {
        const onPatch = vi.fn();
        let renderer: RenderResult | null = null;

        await act(async () => {
            renderer = renderDom(
                React.createElement(ChoiceEdgeAppearanceFields, {
                    choice: makeChoice({
                        render_hints: { editor: { strokeColor: '#ff0000' } },
                    }),
                    onPatch,
                }),
            );
        });

        const resetButton = filterElements(renderer!.container, (node) =>
            directText(node).includes('Reset'),
        )[0];
        expect(resetButton.hasAttribute('disabled')).toBe(false);

        await act(async () => {
            fireEvent.click(resetButton);
        });
        expect(onPatch).toHaveBeenCalledWith({ strokeColor: undefined });
    });

    it('renders embedded variant without the standalone border wrapper', async () => {
        let renderer: RenderResult | null = null;

        await act(async () => {
            renderer = renderDom(
                React.createElement(ChoiceEdgeAppearanceFields, {
                    choice: makeChoice(),
                    onPatch: vi.fn(),
                    variant: 'embedded',
                }),
            );
        });

        const borderWrappers = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'div' &&
                typeof node.getAttribute('class') === 'string' &&
                node.getAttribute('class').includes('border-top'),
        );
        expect(borderWrappers).toHaveLength(0);
        expect(getByAttributes(renderer!.container, { type: 'color' })).toBeTruthy();
    });

    it('disables controls when published', async () => {
        let renderer: RenderResult | null = null;

        await act(async () => {
            renderer = renderDom(
                React.createElement(ChoiceEdgeAppearanceFields, {
                    choice: makeChoice({
                        render_hints: { editor: { strokeColor: '#ff0000' } },
                    }),
                    onPatch: vi.fn(),
                    isPublished: true,
                }),
            );
        });

        const root = renderer!.container;
        expect(getByAttributes(root, { type: 'color' }).hasAttribute('disabled')).toBe(true);
        expect(
            filterElements(root, (node) => directText(node).includes('Reset'))[0].hasAttribute(
                'disabled',
            ),
        ).toBe(true);
        expect(
            getByAttributes(root, { id: 'choice-edge-show-label-verify' }).hasAttribute('disabled'),
        ).toBe(true);
    });
});
it('edits wrap width and leaves invalid intermediate input uncommitted', () => {
    const onPatch = vi.fn();
    let renderer: RenderResult;
    act(() => {
        renderer = renderDom(
            React.createElement(ChoiceEdgeAppearanceFields, {
                choice: makeChoice({ render_hints: { editor: { labelWidth: 160 } } }),
                onPatch,
            }),
        );
    });
    const input = getByAttributes(renderer!.container, { type: 'number' });
    expect(controlValue(input)).toBe('160');
    act(() => fireEvent.change(input, { target: { value: '240' } }));
    expect(onPatch).toHaveBeenCalledWith({ labelWidth: 240 });
    for (const valueAsNumber of [NaN, 79, 601])
        act(() =>
            fireEvent.change(input, {
                target: { value: Number.isNaN(valueAsNumber) ? '' : String(valueAsNumber) },
            }),
        );
    expect(onPatch).toHaveBeenCalledOnce();
    act(() => renderer.unmount());
});

import { getByAttributes, filterElements, directText, controlValue } from '../domQueries';

// @vitest-environment jsdom
import React from 'react';
import type { GraphEditorInfoPanelProps } from '../../src/panels/GraphEditorInfoPanel';
import { describe, expect, it, vi } from 'vitest';
import { AUTOSAVE_STATUS } from '@signalsafe/tree-spec-editor-core';
import GraphEditorInfoPanel from '../../src/panels/GraphEditorInfoPanel';
import { render, act, fireEvent } from '@testing-library/react';

const props: GraphEditorInfoPanelProps = {
    scenarioId: 'scenario',
    versionId: 'version',
    name: 'Example',
    createdAt: null,
    updatedAt: null,
    isPublished: false,
    autosaveStatus: AUTOSAVE_STATUS.IDLE,
    lastValidatedAt: null,
};
function tabs(container: ParentNode) {
    return Array.from(container.querySelectorAll<HTMLButtonElement>('button[role=tab]'));
}
function selectedTab(container: ParentNode) {
    const tab = tabs(container).find((item) => item.getAttribute('aria-selected') === 'true');
    if (!tab) throw new Error('No active information tab');
    return tab;
}
async function press(container: ParentNode, key: string) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    await act(async () => {
        fireEvent(selectedTab(container), event);
    });
    return event;
}
function assertActive(container: ParentNode, label: string) {
    const active = selectedTab(container);
    expect(active.textContent).toBe(label);
    expect(active.tabIndex).toBe(0);
    for (const tab of tabs(container).filter((item) => item !== active))
        expect(tab.tabIndex).toBe(-1);
    const panel = container.querySelector(`[id="${active.getAttribute('aria-controls')}"]`);
    expect(panel?.hasAttribute('hidden')).toBe(false);
    expect(panel?.getAttribute('aria-labelledby')).toBe(active.id);
}
describe('information tab keyboard navigation', () => {
    it('wraps arrow keys, honors Home/End and moves focus to the selected tab', async () => {
        const { container } = render(
            React.createElement(GraphEditorInfoPanel, {
                ...props,
                onUpdateDefaultEdgeType: vi.fn(),
            }),
        );
        assertActive(container, 'Details');
        for (const [key, label] of [
            ['ArrowRight', 'Global settings'],
            ['ArrowRight', 'Details'],
            ['ArrowLeft', 'Global settings'],
            ['Home', 'Details'],
            ['End', 'Global settings'],
            ['ArrowLeft', 'Details'],
        ]) {
            const event = await press(container, key);
            assertActive(container, label);
            expect(event.defaultPrevented).toBe(true);
            expect(document.activeElement).toBe(selectedTab(container));
        }
    });
    it('leaves native non-navigation keys alone and ignores navigation without optional settings', async () => {
        const { container, rerender } = render(
            React.createElement(GraphEditorInfoPanel, {
                ...props,
                onUpdateDefaultEdgeType: vi.fn(),
            }),
        );
        selectedTab(container).focus();
        const original = document.activeElement;
        const ignored = await press(container, 'Tab');
        expect(ignored.defaultPrevented).toBe(false);
        expect(document.activeElement).toBe(original);
        assertActive(container, 'Details');
        rerender(React.createElement(GraphEditorInfoPanel, props));
        expect(tabs(container)).toHaveLength(1);
        const single = await press(container, 'ArrowRight');
        expect(single.defaultPrevented).toBe(false);
        assertActive(container, 'Details');
    });
    it('returns to accessible details when the settings capability is removed', async () => {
        const { container, rerender } = render(
            React.createElement(GraphEditorInfoPanel, {
                ...props,
                onUpdateDefaultEdgeType: vi.fn(),
            }),
        );
        await press(container, 'End');
        rerender(React.createElement(GraphEditorInfoPanel, props));
        assertActive(container, 'Details');
        expect(tabs(container)).toHaveLength(1);
        expect(container.querySelectorAll('[role=tabpanel]')).toHaveLength(1);
    });
    it('keeps tab and panel identities distinct across simultaneous information panels', () => {
        const { container } = render(
            React.createElement(
                React.Fragment,
                null,
                React.createElement(GraphEditorInfoPanel, props),
                React.createElement(GraphEditorInfoPanel, props),
            ),
        );
        const allTabs = tabs(container);
        expect(new Set(allTabs.map((tab) => tab.id)).size).toBe(2);
        for (const tab of allTabs)
            expect(
                container
                    .querySelector(`[id="${tab.getAttribute('aria-controls')}"]`)
                    ?.getAttribute('aria-labelledby'),
            ).toBe(tab.id);
    });
});

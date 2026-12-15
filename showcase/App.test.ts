// @vitest-environment jsdom
import { createElement, type ReactNode } from 'react';
import type { TreeSpecWire } from '@signalsafe/tree-spec';
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
const state = vi.hoisted(() => ({ ready: false, error: '' }));
vi.mock('./useShowcaseTheme', () => ({
    useShowcaseTheme: () => ({ site: {}, colorScheme: 'light', ...state }),
}));
vi.mock('@signalsafe/learning-react/authoring/LearningAppearance', async () => {
    const { createContext } = await import('react');
    return { LearningAppearanceContext: createContext<{ editorStatus?: ReactNode }>({}) };
});
vi.mock('@signalsafe/learning-react/scenarios/ScenarioGraphDraftEditor', async () => {
    const { useContext } = await import('react');
    const { LearningAppearanceContext } =
        await import('@signalsafe/learning-react/authoring/LearningAppearance');
    return {
        ScenarioGraphDraftEditor: ({
            value,
            onChange,
            onSaveDraft,
        }: {
            value: TreeSpecWire;
            onChange: (value: TreeSpecWire) => void;
            onSaveDraft: () => Promise<void>;
        }) =>
            createElement(
                'section',
                null,
                createElement('output', { 'data-testid': 'draft-start' }, value.start_node),
                createElement(
                    'button',
                    { onClick: () => onChange({ ...value, start_node: 'changed' }) },
                    'Change draft',
                ),
                createElement(
                    'button',
                    {
                        onClick: () => {
                            void onSaveDraft();
                        },
                    },
                    'Save draft',
                ),
                useContext(LearningAppearanceContext).editorStatus,
            ),
    };
});
import { App } from './App';
describe('published composition demonstration', () => {
    it('shows theme readiness, errors and the current draft save result', async () => {
        const { rerender } = render(createElement(App));
        expect(screen.getByText('Loading editor theme…')).toBeDefined();
        state.ready = true;
        state.error = 'theme failure';
        rerender(createElement(App));
        expect(screen.getByRole('alert').textContent).toBe('theme failure');
        expect(screen.getByTestId('draft-start').textContent).toBe('request');
        fireEvent.click(screen.getByRole('button', { name: 'Change draft' }));
        expect(screen.getByTestId('draft-start').textContent).toBe('changed');
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
        });
        expect(screen.getByText('Sample draft saved in this tab.')).toBeDefined();
        state.error = '';
        rerender(createElement(App));
        expect(screen.queryByRole('alert')).toBeNull();
    });
});

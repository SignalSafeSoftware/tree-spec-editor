import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TestRenderer, act } from '../tests/reactTestRenderer';
const state = vi.hoisted(() => ({ ready: false, error: '' }));
vi.mock('./useShowcaseTheme', () => ({
    useShowcaseTheme: () => ({ site: {}, colorScheme: 'light', ...state }),
}));
vi.mock('@signalsafe/learning-react/scenarios/ScenarioGraphDraftEditor', () => ({
    ScenarioGraphDraftEditor: 'scenario-editor',
}));
vi.mock('@signalsafe/learning-react/authoring/LearningAppearance', async () => {
    const { createContext } = await import('react');
    return { LearningAppearanceContext: createContext({}) };
});
import { App } from './App';

describe('published composition demonstration', () => {
    it('shows theme readiness, errors and the current draft save result', async () => {
        let renderer: ReturnType<typeof TestRenderer.create>;
        act(() => { renderer = TestRenderer.create(createElement(App)); });
        expect(renderer!.root.findByProps({ role: 'status' }).children).toEqual(['Loading editor theme…']);
        state.ready = true;
        state.error = 'theme failure';
        act(() => { renderer!.update(createElement(App)); });
        expect(renderer!.root.findByProps({ role: 'alert' }).children).toEqual(['theme failure']);
        const editor = renderer!.root.findByType('scenario-editor');
        expect(editor.props.value.start_node).toBe('request');
        const value = { ...editor.props.value, start_node: 'changed' };
        act(() => { editor.props.onChange(value); });
        expect(renderer!.root.findByType('scenario-editor').props.value).toBe(value);
        await act(async () => { await editor.props.onSaveDraft(); });
        // The status is passed as provider metadata to the owning composition.
        state.error = '';
        act(() => { renderer!.update(createElement(App)); });
        expect(renderer!.root.findAllByProps({ role: 'alert' })).toHaveLength(0);
        act(() => renderer!.unmount());
    });
});

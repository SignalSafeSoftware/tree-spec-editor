// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import InspectorPanel from '../../src/panels/InspectorPanel';
import { END_NODE_ID, type EditorNode, type EditorTree } from '@signalsafe/tree-spec-editor-core';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

function createTree(): EditorTree {
    return {
        start_node: 'start',
        nodes: {
            start: {
                id: 'start',
                type: 'prompt',
                prompt: 'Review the suspicious message',
                choices: [
                    { id: 'investigate', label: 'Investigate' },
                    { id: 'escalate', label: 'Escalate' },
                ],
                position: { x: 0, y: 0 },
            },
            follow_up: {
                id: 'follow_up',
                type: 'email',
                prompt: 'Open the attachment?',
                choices: [],
                position: { x: 200, y: 100 },
            },
        },
        transitions: [
            {
                id: 't-investigate',
                fromNodeId: 'start',
                fromChoiceId: 'investigate',
                toNodeId: 'follow_up',
            },
            {
                id: 't-escalate',
                fromNodeId: 'start',
                fromChoiceId: 'escalate',
                toNodeId: END_NODE_ID,
                outcome: 'safe',
            },
        ],
    };
}

function startNode(tree: EditorTree): EditorNode {
    return tree.nodes.start as EditorNode;
}

function mockPointerEvent() {
    return { preventDefault: vi.fn(), stopPropagation: vi.fn() };
}

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

function findFormSelects(root: HTMLElement) {
    return filterElements(
        root,
        (node) => node.tagName.toLowerCase() === 'select' && typeof controlValue(node) === 'string',
    );
}

function findChoiceContainers(root: HTMLElement) {
    return filterElements(
        root,
        (node) =>
            node.tagName.toLowerCase() === 'div' &&
            typeof node.getAttribute('id') === 'string' &&
            node.getAttribute('id').startsWith('choice-editor-'),
    );
}

describe('InspectorPanel', () => {
    it('renders the empty state when no node is selected', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree: createTree(),
                    selectedNode: null,
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const emptyNodes = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'em' &&
                directText(node).includes('Select a node to edit it.'),
        );
        expect(emptyNodes).toHaveLength(1);
    });

    it('renders type select, prompt textarea, and one choice row per choice', async () => {
        const tree = createTree();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const root = renderer!.container;
        const textareas = filterElements(root, (n) => n.tagName.toLowerCase() === 'textarea');
        expect(textareas).toHaveLength(1);
        expect(controlValue(textareas[0])).toBe('Review the suspicious message');

        expect(findChoiceContainers(root)).toHaveLength(2);
    });

    it('renders the outcome <select> only when a choice targets END', async () => {
        const tree = createTree();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const selects = findFormSelects(renderer!.container);
        const outcomeSelects = selects.filter(
            (s) =>
                controlValue(s) === 'safe' ||
                controlValue(s) === 'at_risk' ||
                controlValue(s) === 'compromised',
        );
        expect(outcomeSelects).toHaveLength(1);
    });

    it('uses the canonical TerminalOutcome options by default', async () => {
        const tree = createTree();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const root = renderer!.container;
        const allOptions = filterElements(root, (n) => n.tagName.toLowerCase() === 'option');
        const optionValues = allOptions.map((o) => String(controlValue(o)));
        expect(optionValues).toContain('safe');
        expect(optionValues).toContain('at_risk');
        expect(optionValues).toContain('compromised');
    });

    it('respects a host-supplied outcomeOptions override', async () => {
        const tree = createTree();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    outcomeOptions: [
                        { value: 'pass', label: 'Pass' },
                        { value: 'fail', label: 'Fail' },
                    ],
                }),
            );
        });

        const allOptions = filterElements(
            renderer!.container,
            (n) => n.tagName.toLowerCase() === 'option',
        );
        const optionValues = allOptions.map((o) => String(controlValue(o)));
        expect(optionValues).toContain('pass');
        expect(optionValues).toContain('fail');
        expect(optionValues).not.toContain('safe');
        expect(optionValues).not.toContain('compromised');
    });

    it('hides the outcome <select> when hideOutcomeField is true', async () => {
        const tree = createTree();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    hideOutcomeField: true,
                }),
            );
        });

        const allOptions = filterElements(
            renderer!.container,
            (n) => n.tagName.toLowerCase() === 'option',
        );
        const optionValues = allOptions.map((o) => String(controlValue(o)));
        expect(optionValues).not.toContain('safe');
        expect(optionValues).not.toContain('at_risk');
        expect(optionValues).not.toContain('compromised');
    });

    it('fires onAddChoice when the add choice control is activated', async () => {
        const tree = createTree();
        const onAddChoice = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice,
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const addButtons = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'button' &&
                node.getAttribute('aria-label') === 'Add choice',
        );
        expect(addButtons).toHaveLength(1);
        await act(async () => {
            fireEvent.click(addButtons[0]);
        });
        expect(onAddChoice).toHaveBeenCalledTimes(1);
    });

    it('forwards the choice id to onDeleteChoice when delete is activated', async () => {
        const tree = createTree();
        const onDeleteChoice = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice,
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const deleteButtons = filterElements(
            renderer!.container,
            (node) =>
                node.getAttribute('role') === 'button' &&
                node.getAttribute('aria-label') === 'Delete choice',
        );
        expect(deleteButtons).toHaveLength(2);
        await act(async () => {
            fireEvent.click(deleteButtons[0], mockPointerEvent());
        });
        expect(onDeleteChoice).toHaveBeenCalledWith('investigate');
    });

    it('forwards move up/down to onMoveChoice when reorder controls are wired', async () => {
        const tree = createTree();
        const onMoveChoice = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onMoveChoice,
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const moveUpButtons = filterElements(
            renderer!.container,
            (node) =>
                node.getAttribute('role') === 'button' &&
                node.getAttribute('aria-label') === 'Move choice up',
        );
        const moveDownButtons = filterElements(
            renderer!.container,
            (node) =>
                node.getAttribute('role') === 'button' &&
                node.getAttribute('aria-label') === 'Move choice down',
        );
        expect(moveUpButtons).toHaveLength(2);
        expect(moveDownButtons).toHaveLength(2);
        expect(
            moveUpButtons[0].getAttribute('aria-disabled') ??
                moveUpButtons[0].getAttribute('aria-disabled'),
        ).toBe('true');
        expect(
            moveDownButtons[1].getAttribute('aria-disabled') ??
                moveDownButtons[1].getAttribute('aria-disabled'),
        ).toBe('true');

        await act(async () => {
            fireEvent.click(moveDownButtons[0], mockPointerEvent());
            fireEvent.click(moveUpButtons[1], mockPointerEvent());
        });
        expect(onMoveChoice).toHaveBeenNthCalledWith(1, 'investigate', 'down');
        expect(onMoveChoice).toHaveBeenNthCalledWith(2, 'escalate', 'up');
    });

    it('calls onSetChoiceOutcome with the new outcome string', async () => {
        const tree = createTree();
        const onSetChoiceOutcome = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome,
                }),
            );
        });

        const selects = findFormSelects(renderer!.container);
        const outcomeSelect = selects.find(
            (s) =>
                controlValue(s) === 'safe' ||
                controlValue(s) === 'at_risk' ||
                controlValue(s) === 'compromised',
        );
        expect(outcomeSelect).toBeTruthy();
        await act(async () => {
            fireEvent.change(outcomeSelect!, { target: { value: 'compromised' } });
        });
        expect(onSetChoiceOutcome).toHaveBeenCalledWith('escalate', 'compromised');
    });

    it('passes node context to a custom answer options editor', async () => {
        const tree = createTree();
        const selectedNode = startNode(tree);
        selectedNode.response = { type: 'multiple', options: [{ id: 'a', label: 'A' }] };
        const renderAnswerOptions = vi.fn(() =>
            React.createElement('div', { 'data-testid': 'answer-options' }, 'Custom options'),
        );
        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode,
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    renderAnswerOptions,
                    renderChoiceMatch: () =>
                        React.createElement(
                            'div',
                            { 'data-testid': 'matched-options' },
                            'Matched Options',
                        ),
                    renderTypeField: () =>
                        React.createElement('input', { value: 'prompt', readOnly: true }),
                }),
            );
        });
        expect(renderAnswerOptions).toHaveBeenCalledOnce();
        expect(
            getByAttributes(renderer!.container, { 'data-testid': 'answer-options' }),
        ).toBeTruthy();
        expect(
            getAllByAttributes(renderer!.container, { 'data-testid': 'matched-options' }),
        ).toHaveLength(2);
        expect(
            getAllByTag(renderer!.container, 'legend').some((item) =>
                directText(item).includes('Answer options'),
            ),
        ).toBe(false);
    });

    it.each([null, 'investigate', 'missing'])(
        'inspects only the selected node or choice %s',
        async (focusChoiceId) => {
            const tree = createTree();
            await act(async () => {
                renderer = renderDom(
                    React.createElement(InspectorPanel, {
                        tree,
                        selectedNode: startNode(tree),
                        selectionInspector: true,
                        focusChoiceId,
                        onUpdateSelectedNode: vi.fn(),
                        onAddChoice: vi.fn(),
                        onDeleteChoice: vi.fn(),
                        onSetChoiceTarget: vi.fn(),
                        onSetChoiceOutcome: vi.fn(),
                    }),
                );
            });
            const choiceSelected = focusChoiceId === 'investigate';
            expect(
                getAllByTag(renderer!.container, 'span').some((item) =>
                    directText(item).includes('Required'),
                ),
            ).toBe(!choiceSelected);
            expect(
                getAllByTag(renderer!.container, 'span').some((item) =>
                    directText(item).includes('Choice properties'),
                ),
            ).toBe(choiceSelected);
            expect(
                getAllByAttributes(renderer!.container, { 'aria-label': 'Add choice' }),
            ).toHaveLength(0);
            expect(
                getAllByAttributes(renderer!.container, { 'aria-label': 'Delete choice' }),
            ).toHaveLength(0);
        },
    );

    it('omits response controls when the host supplies a display-only node', async () => {
        const tree = createTree();
        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    hideResponseFields: true,
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });
        expect(
            getAllByAttributes(renderer!.container, { 'aria-label': 'Response type' }),
        ).toHaveLength(0);
    });

    it('renders renderExtraNodeFields output below the prompt', async () => {
        const tree = createTree();
        const renderExtraNodeFields = vi.fn(() =>
            React.createElement('div', { 'data-testid': 'node-extra' }, 'extra-node'),
        );

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    renderExtraNodeFields,
                }),
            );
        });

        expect(renderExtraNodeFields).toHaveBeenCalledTimes(1);
        const ctxArg = renderExtraNodeFields.mock.calls[0]?.[0] as {
            node: { id: string };
            isPublished: boolean;
        };
        expect(ctxArg.node.id).toBe('start');
        expect(ctxArg.isPublished).toBe(false);
        expect(getByAttributes(renderer!.container, { 'data-testid': 'node-extra' })).toBeTruthy();
    });

    it('renders renderExtraChoiceFields once per choice', async () => {
        const tree = createTree();
        const renderExtraChoiceFields = vi.fn(({ choice }: { choice: { id: string } }) =>
            React.createElement('div', { 'data-testid': `choice-extra-${choice.id}` }, choice.id),
        );

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    renderExtraChoiceFields,
                }),
            );
        });

        expect(renderExtraChoiceFields).toHaveBeenCalledTimes(2);
        expect(
            getByAttributes(renderer!.container, { 'data-testid': 'choice-extra-investigate' }),
        ).toBeTruthy();
        expect(
            getByAttributes(renderer!.container, { 'data-testid': 'choice-extra-escalate' }),
        ).toBeTruthy();
    });

    it('honors the title, emptyStateText, and typeHelperText overrides', async () => {
        const tree = createTree();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    title: 'Node Settings',
                    typeHelperText: 'Custom type helper.',
                }),
            );
        });

        const root = renderer!.container;
        const titleNodes = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'span' &&
                n.textContent === 'Node Settings' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-text--semibold'),
        );
        expect(titleNodes).toHaveLength(1);

        const helperNodes = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'div' && directText(n).includes('Custom type helper.'),
        );
        expect(helperNodes).toHaveLength(1);
    });

    it('fires onDeleteSelectedNode when the Required header delete control is activated', async () => {
        const tree = createTree();
        const onDeleteSelectedNode = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    onDeleteSelectedNode,
                }),
            );
        });

        const deleteButtons = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'button' &&
                node.getAttribute('aria-label') === 'Delete node',
        );
        expect(deleteButtons).toHaveLength(1);
        await act(async () => {
            fireEvent.click(deleteButtons[0]);
        });
        expect(onDeleteSelectedNode).toHaveBeenCalledTimes(1);
    });

    it('updates node type from the preset select and custom type input', async () => {
        const tree = createTree();
        const onUpdateSelectedNode = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode,
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const typeSelect = findFormSelects(renderer!.container).find(
            (select) => controlValue(select) === 'prompt',
        );
        expect(typeSelect).toBeTruthy();
        await act(async () => {
            fireEvent.change(typeSelect!, { target: { value: 'email' } });
        });
        expect(onUpdateSelectedNode).toHaveBeenCalledWith({ type: 'email' });

        await act(async () => {
            renderer!.rerender(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: {
                        ...startNode(tree),
                        type: 'custom_flow',
                    },
                    onUpdateSelectedNode,
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const customTypeInput = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'input' &&
                node.getAttribute('placeholder') === 'Enter custom type…',
        )[0];
        await act(async () => {
            fireEvent.change(customTypeInput, { target: { value: 'updated_custom' } });
        });
        expect(onUpdateSelectedNode).toHaveBeenCalledWith({ type: 'updated_custom' });
    });

    it('shows the empty choices placeholder when the selected node has no choices', async () => {
        const tree = createTree();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: tree.nodes.follow_up as EditorNode,
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const emptyChoices = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'em' && directText(node).includes('No choices'),
        );
        expect(emptyChoices).toHaveLength(1);
    });

    it('forwards prompt textarea edits to onUpdateSelectedNode', async () => {
        const tree = createTree();
        const onUpdateSelectedNode = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode,
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const textarea = getMatchingElement(
            renderer!.container,
            (node) => node.tagName.toLowerCase() === 'textarea',
        );
        await act(async () => {
            fireEvent.change(textarea, { target: { value: 'Updated prompt copy' } });
        });
        expect(onUpdateSelectedNode).toHaveBeenCalledWith({ prompt: 'Updated prompt copy' });
    });

    it('renders the custom type input for non-preset node types', async () => {
        const tree = createTree();
        const customNode: EditorNode = {
            ...startNode(tree),
            type: 'custom_flow',
        };

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: customNode,
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const customTypeInput = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'input' &&
                node.getAttribute('placeholder') === 'Enter custom type…',
        );
        expect(customTypeInput).toHaveLength(1);
        expect(controlValue(customTypeInput[0])).toBe('custom_flow');
    });

    it('forwards choice label edits to onUpdateSelectedNode', async () => {
        const tree = createTree();
        const onUpdateSelectedNode = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode,
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const labelInputs = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'input' &&
                typeof controlValue(node) === 'string' &&
                controlValue(node) === 'Investigate',
        );
        expect(labelInputs).toHaveLength(1);
        await act(async () => {
            fireEvent.change(labelInputs[0], { target: { value: 'Investigate further' } });
        });
        expect(onUpdateSelectedNode).toHaveBeenCalledWith({
            choices: [
                { id: 'investigate', label: 'Investigate further' },
                { id: 'escalate', label: 'Escalate' },
            ],
        });
    });

    it('renders choice type selector and invokes onSetChoiceType', async () => {
        const tree = createTree();
        const onSetChoiceType = vi.fn();
        const choiceTypes = [{ id: 'verify', label: 'Verify through official channels' }];

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    choiceTypes,
                    onSetChoiceType,
                }),
            );
        });

        const typeSelect = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'select' &&
                node.getAttribute('aria-label')?.startsWith('Choice type for'),
        )[0];
        expect(typeSelect).toBeTruthy();
        await act(async () => {
            fireEvent.change(typeSelect, { target: { value: 'verify' } });
        });
        expect(onSetChoiceType).toHaveBeenCalledWith(
            'investigate',
            'verify',
            'Verify through official channels',
        );
    });

    it('calls onFocusChoice when a choice field receives focus', async () => {
        const tree = createTree();
        const onFocusChoice = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    onFocusChoice,
                }),
            );
        });

        const choiceCard = getByAttributes(renderer!.container, {
            id: 'choice-editor-start-investigate',
        });
        await act(async () => {
            fireEvent.focusIn(choiceCard);
        });
        expect(onFocusChoice).toHaveBeenCalledWith('investigate');
    });

    it('shows the custom choice type option when the choice id is not in choiceTypes', async () => {
        const tree = createTree();
        const choiceTypes = [{ id: 'verify', label: 'Verify through official channels' }];

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    choiceTypes,
                    onSetChoiceType: vi.fn(),
                }),
            );
        });

        const typeSelect = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'select' &&
                node.getAttribute('aria-label')?.startsWith('Choice type for'),
        )[0];
        expect(typeSelect).toBeTruthy();

        const customOption = filterElements(
            typeSelect,
            (node) =>
                node.tagName.toLowerCase() === 'option' && controlValue(node) === '__custom__',
        )[0];
        expect(directText(customOption).join('')).toBe('investigate (custom)');
    });

    it('omits the custom choice type option when the choice id is in choiceTypes', async () => {
        const tree = createTree();
        const choiceTypes = [
            { id: 'investigate', label: 'Investigate further' },
            { id: 'verify', label: 'Verify through official channels' },
        ];

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                    choiceTypes,
                    onSetChoiceType: vi.fn(),
                }),
            );
        });

        const typeSelect = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'select' &&
                node.getAttribute('aria-label') === 'Choice type for investigate',
        )[0];
        const customOptions = filterElements(
            typeSelect,
            (node) =>
                node.tagName.toLowerCase() === 'option' && controlValue(node) === '__custom__',
        );
        expect(customOptions).toHaveLength(0);
    });

    it('disables the add choice control when published', async () => {
        const tree = createTree();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    isPublished: true,
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const addButton = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'button' &&
                node.getAttribute('aria-label') === 'Add choice',
        )[0];
        expect(addButton.hasAttribute('disabled')).toBe(true);
    });

    it('treats a node with undefined choices as empty', async () => {
        const tree = createTree();
        const nodeWithoutChoices = {
            ...tree.nodes.follow_up,
            choices: undefined,
        } as EditorNode;

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: nodeWithoutChoices,
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const emptyChoices = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'em' && directText(node).includes('No choices'),
        );
        expect(emptyChoices).toHaveLength(1);
    });

    it('activates choice action icons on Enter and Space keydown', async () => {
        const tree = createTree();
        const onDeleteChoice = vi.fn();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice,
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const deleteIcon = filterElements(
            renderer!.container,
            (node) =>
                node.getAttribute('role') === 'button' &&
                node.getAttribute('aria-label') === 'Delete choice',
        )[0];
        const mockKeyEvent = (key: string) => ({
            key,
            preventDefault: vi.fn(),
            stopPropagation: vi.fn(),
        });

        await act(async () => {
            fireEvent.keyDown(deleteIcon, mockKeyEvent('Enter'));
        });
        expect(onDeleteChoice).toHaveBeenCalledWith('investigate');

        await act(async () => {
            fireEvent.keyDown(deleteIcon, mockKeyEvent(' '));
        });
        expect(onDeleteChoice).toHaveBeenCalledTimes(2);
    });

    it('hides the choices list body when the choices header collapse is toggled', async () => {
        const tree = createTree();

        await act(async () => {
            renderer = renderDom(
                React.createElement(InspectorPanel, {
                    tree,
                    selectedNode: startNode(tree),
                    onUpdateSelectedNode: vi.fn(),
                    onAddChoice: vi.fn(),
                    onDeleteChoice: vi.fn(),
                    onSetChoiceTarget: vi.fn(),
                    onSetChoiceOutcome: vi.fn(),
                }),
            );
        });

        const choicesBodies = filterElements(
            renderer!.container,
            (node) =>
                typeof node.getAttribute('class') === 'string' &&
                node.getAttribute('class').includes('graph-editor-card__body--flush'),
        );
        expect(choicesBodies).toHaveLength(1);
        expect(choicesBodies[0].getAttribute('class')).not.toContain('graph-editor-hidden');

        const collapseButtons = filterElements(
            renderer!.container,
            (node) =>
                node.tagName.toLowerCase() === 'button' &&
                node.getAttribute('aria-label') === 'Collapse panel',
        );
        expect(collapseButtons.length).toBeGreaterThan(1);
        await act(async () => {
            fireEvent.click(collapseButtons[1]);
        });

        expect(choicesBodies[0].getAttribute('class')).toContain('graph-editor-hidden');
        expect(choicesBodies[0].getAttribute('aria-hidden')).toBe('true');
    });
});

it('lets the host replace choice keys and labels with contextual fields', async () => {
    const tree = createTree();
    const update = vi.fn();
    const key = vi.fn(() =>
        React.createElement('span', { 'data-field': 'choice-key' }, 'Key editor'),
    );
    const label = vi.fn(() =>
        React.createElement('span', { 'data-field': 'choice-label' }, 'Label editor'),
    );
    await act(async () => {
        renderer = renderDom(
            React.createElement(InspectorPanel, {
                tree,
                selectedNode: startNode(tree),
                selectionInspector: true,
                focusChoiceId: 'investigate',
                onUpdateSelectedNode: update,
                onAddChoice: vi.fn(),
                onDeleteChoice: vi.fn(),
                onSetChoiceTarget: vi.fn(),
                onSetChoiceOutcome: vi.fn(),
                renderChoiceKey: key,
                renderChoiceLabel: label,
            }),
        );
    });
    expect(
        directText(getByAttributes(renderer!.container, { 'data-field': 'choice-key' })),
    ).toEqual(['Key editor']);
    expect(key).toHaveBeenCalledWith(
        expect.objectContaining({
            tree,
            node: startNode(tree),
            choice: startNode(tree).choices[0],
            onUpdateNode: update,
        }),
    );
    expect(label).toHaveBeenCalledWith(
        expect.objectContaining({ transition: tree.transitions[0], isPublished: false }),
    );
});

import {
    getAllByTag,
    getByAttributes,
    getAllByAttributes,
    getMatchingElement,
    filterElements,
    directText,
    controlValue,
} from '../domQueries';

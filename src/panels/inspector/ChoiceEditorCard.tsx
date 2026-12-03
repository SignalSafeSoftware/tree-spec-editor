import ChoiceResponseMatch from './ChoiceResponseMatch.js';
import type { ChangeEvent } from 'react';

import {
    END_NODE_ID,
    getTransition,
    type EditorChoice,
    type EditorNode,
} from '@signalsafe/tree-spec-editor-core';

import { LIST_SELECTION_CLASS, LIST_SELECTION_TEXT_CLASS } from '../../lib/selectionStyles.js';
import {
    EDITOR_CHOICE_INSPECTOR_ACTIONS,
    EDITOR_CHOICE_TOGGLE,
    EDITOR_TEXT_TRUNCATE,
    EDITOR_CHOICE_INSPECTOR_HEADER,
    EDITOR_FLEX_BETWEEN,
    EDITOR_FLEX_FILL,
    EDITOR_FLEX_GROW_1,
    EDITOR_FLEX_ROW,
    EDITOR_FLEX_SHRINK_0,
    EDITOR_LIST_ITEM,
    EDITOR_LIST_ITEM_CHOICE_INSPECTOR,
    EDITOR_MIN_W_0,
    EDITOR_SPACING_MB_0,
    EDITOR_SPACING_MB_1,
    EDITOR_SPACING_MB_2,
    EDITOR_SPACING_MT_0,
    EDITOR_SPACING_MT_2,
    joinClasses,
} from '../../ui/editorClasses.js';
import {
    EditorField,
    EditorInput,
    EditorLabel,
    EditorSelect,
} from '../../ui/primitives.js';
import { choiceActionIconProps } from './choiceActionIconProps.js';
import type { ChoiceEditorSharedProps, ChoiceTypeOption } from './types.js';

function choiceTypeSelection(
    choice: EditorChoice,
    choiceTypes: ReadonlyArray<ChoiceTypeOption> | undefined,
    hasTypeSetter: boolean,
): { showTypeSelect: boolean; isCustomType: boolean } {
    const knownTypeIds = new Set((choiceTypes ?? []).map((type) => type.id));
    const showTypeSelect = Boolean(choiceTypes?.length && hasTypeSetter);
    return { showTypeSelect, isCustomType: showTypeSelect && !knownTypeIds.has(choice.id) };
}

function choicesWithUpdatedLabel(node: EditorNode, choiceId: string, label: string): EditorChoice[] {
    return (node.choices ?? []).map((choice) =>
        choice.id === choiceId ? { ...choice, label } : choice,
    );
}

function ChoiceKeyField({choice, tree, selectedNode, isPublished, onUpdateSelectedNode,
    renderChoiceKey, choiceTypes, onSetChoiceType, usedChoiceTypeIds}: Readonly<Pick<ChoiceEditorSharedProps,
    'tree' | 'selectedNode' | 'isPublished' | 'onUpdateSelectedNode' |
    'renderChoiceKey' | 'choiceTypes' | 'onSetChoiceType'> & {
    choice: EditorChoice; usedChoiceTypeIds: Set<string>;
}>) {
    const {showTypeSelect, isCustomType} = choiceTypeSelection(choice, choiceTypes, Boolean(onSetChoiceType));
    const transition = getTransition(tree, selectedNode.id, choice.id);
    if (renderChoiceKey) return renderChoiceKey({
                        tree, node: selectedNode, choice, transition,
                        isPublished, onUpdateNode: onUpdateSelectedNode,
                    });
    if (showTypeSelect) return (
                        <EditorField className={joinClasses(EDITOR_SPACING_MB_0, EDITOR_FLEX_FILL, EDITOR_MIN_W_0)}>
                            <EditorLabel className={EDITOR_SPACING_MB_1}>Choice key</EditorLabel>
                            <EditorSelect
                                value={isCustomType ? '__custom__' : choice.id}
                                disabled={isPublished}
                                aria-label={`Choice type for ${choice.id}`}
                                onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                                    const nextTypeId = event.target.value;
                                    if (nextTypeId && nextTypeId !== '__custom__') {
                                        const type = choiceTypes!.find((item) => item.id === nextTypeId);
                                        onSetChoiceType!(choice.id, nextTypeId, type?.label);
                                    }
                                }}
                            >
                                {choiceTypes!.map((type) => (
                                    <option
                                        key={type.id}
                                        value={type.id}
                                        disabled={
                                            type.id !== choice.id && usedChoiceTypeIds.has(type.id)
                                        }
                                        title={type.label}
                                    >
                                        {type.id}
                                    </option>
                                ))}
                                {isCustomType ? (
                                    <option value="__custom__">{choice.id} (custom)</option>
                                ) : null}
                            </EditorSelect>
                        </EditorField>);
    return (
                        <EditorField className={joinClasses(EDITOR_SPACING_MB_0, EDITOR_FLEX_FILL, EDITOR_MIN_W_0)}>
                            <EditorLabel className={EDITOR_SPACING_MB_1}>Choice key</EditorLabel>
                            <EditorInput
                                readOnly
                                className="graph-editor-input--plain graph-editor-text--uppercase graph-editor-text--semibold"
                                value={choice.id}
                            />
                        </EditorField>);
}

export default function ChoiceEditorCard({
    choice,
    tree,
    selectedNode,
    focusChoiceId,
    onlyChoiceId,
    isPublished,
    canMoveUp,
    canMoveDown,
    usedChoiceTypeIds,
    onUpdateSelectedNode,
    onDeleteChoice,
    onMoveChoice,
    onSetChoiceTarget,
    onSetChoiceOutcome,
    onSetChoiceType,
    choiceTypes,
    outcomeOptions,
    hideOutcomeField,
    renderExtraChoiceFields,
    renderChoiceMatch,
    renderChoiceLabel,
    renderChoiceKey,
    onFocusChoice,
    collapsible = false,
    expanded = true,
    onToggleExpanded,
}: Readonly<ChoiceEditorSharedProps & {
    choice: EditorChoice;
    canMoveUp: boolean;
    canMoveDown: boolean;
    usedChoiceTypeIds: Set<string>;
    collapsible?: boolean;
    expanded?: boolean;
    onToggleExpanded?: () => void;
}>) {
    const transition = getTransition(tree, selectedNode.id, choice.id);
    const targetNodeId = transition?.toNodeId ?? '';
    const outcomeValue = transition?.outcome ?? outcomeOptions[0]?.value ?? '';
    const isFocused = !onlyChoiceId && focusChoiceId === choice.id;
    const showOutcome = !hideOutcomeField && targetNodeId === END_NODE_ID;

    const actions = onlyChoiceId ? null : (
        <div className={EDITOR_CHOICE_INSPECTOR_ACTIONS}>
            {onMoveChoice ? (
                <>
                    <span
                        {...choiceActionIconProps(
                            () => onMoveChoice(choice.id, 'up'),
                            'Move choice up',
                            undefined,
                            isPublished || !canMoveUp,
                            '↑',
                            'move-up',
                        )}
                    />
                    <span
                        {...choiceActionIconProps(
                            () => onMoveChoice(choice.id, 'down'),
                            'Move choice down',
                            undefined,
                            isPublished || !canMoveDown,
                            '↓',
                            'move-down',
                        )}
                    />
                </>
            ) : null}
            <span
                {...choiceActionIconProps(
                    () => onDeleteChoice(choice.id),
                    'Delete choice',
                    'graph-editor-action-icon--danger',
                    isPublished,
                    '×',
                    'delete',
                )}
            />
        </div>
    );

    const bodyId = `choice-editor-body-${selectedNode.id}-${choice.id}`;
    const body = (
        <div className="graph-editor-field-stack">
            <div className={joinClasses(EDITOR_CHOICE_INSPECTOR_HEADER, EDITOR_FLEX_BETWEEN, EDITOR_SPACING_MB_2)}>
                <div className={joinClasses(EDITOR_FLEX_ROW, EDITOR_FLEX_GROW_1, EDITOR_MIN_W_0, 'graph-editor-flex--gap')}>
                    <ChoiceKeyField choice={choice} tree={tree} selectedNode={selectedNode}
                        isPublished={isPublished} onUpdateSelectedNode={onUpdateSelectedNode}
                        renderChoiceKey={renderChoiceKey} choiceTypes={choiceTypes}
                        onSetChoiceType={onSetChoiceType} usedChoiceTypeIds={usedChoiceTypeIds} />
                    {hideOutcomeField ? null : (
                        <EditorField className={joinClasses(EDITOR_SPACING_MB_0, EDITOR_FLEX_FILL, EDITOR_MIN_W_0)}>
                            <EditorLabel className={EDITOR_SPACING_MB_1}>Outcome</EditorLabel>
                            {showOutcome ? (
                                <EditorSelect
                                    value={outcomeValue}
                                    disabled={isPublished}
                                    aria-label={`Outcome for ${choice.id}`}
                                    onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                                        onSetChoiceOutcome(choice.id, e.target.value)
                                    }
                                >
                                    {outcomeOptions.map((opt) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </EditorSelect>
                            ) : (
                                <EditorSelect disabled aria-label={`Outcome for ${choice.id}`} value="">
                                    <option value="">When Next is END</option>
                                </EditorSelect>
                            )}
                        </EditorField>
                    )}
                </div>
                {collapsible ? null : actions}
            </div>
            {renderChoiceLabel ? renderChoiceLabel({
                tree, node: selectedNode, choice,
                transition: getTransition(tree, selectedNode.id, choice.id),
                isPublished, onUpdateNode: onUpdateSelectedNode,
            }) : <EditorField>
            <EditorLabel className={EDITOR_SPACING_MT_0}>Label</EditorLabel>
            <EditorInput
                disabled={isPublished}
                value={choice.label}
                aria-label="Choice label"
                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                    const updatedChoices = choicesWithUpdatedLabel(
                        selectedNode, choice.id, event.target.value,
                    );
                    onUpdateSelectedNode({ choices: updatedChoices });
                }}
            />
            </EditorField>}
            <EditorField>
            <EditorLabel className={EDITOR_SPACING_MT_2}>Next</EditorLabel>
            <EditorSelect
                disabled={isPublished}
                value={targetNodeId}
                aria-label="Next node"
                onChange={(e: ChangeEvent<HTMLSelectElement>) => onSetChoiceTarget(choice.id, e.target.value)}
            >
                <option value="">(not connected)</option>
                {Object.values(tree.nodes).map((n) => (
                    <option key={n.id} value={n.id}>
                        {n.id} · {n.prompt?.slice(0, 40) || n.type}
                    </option>
                ))}
                <option value={END_NODE_ID}>END</option>
            </EditorSelect>
            </EditorField>

            {renderChoiceMatch ? renderChoiceMatch({tree, node: selectedNode, choice, transition, isPublished, onUpdateNode: onUpdateSelectedNode}) : <ChoiceResponseMatch node={selectedNode} choice={choice} disabled={isPublished} update={onUpdateSelectedNode} />}
            {renderExtraChoiceFields?.({
                      tree,
                      node: selectedNode,
                      choice,
                      transition,
                      isPublished,
                      onUpdateNode: onUpdateSelectedNode,
                  })}
        </div>
    );

    return (
        <div
            id={`choice-editor-${selectedNode.id}-${choice.id}`}
            className={joinClasses(
                EDITOR_LIST_ITEM,
                EDITOR_LIST_ITEM_CHOICE_INSPECTOR,
                isFocused && LIST_SELECTION_CLASS,
                isFocused && LIST_SELECTION_TEXT_CLASS,
            )}
            onFocusCapture={() => onFocusChoice?.(choice.id)}
        >
            {collapsible ? (
                <>
                    <div className={joinClasses(EDITOR_FLEX_BETWEEN, expanded && EDITOR_SPACING_MB_2)}>
                        <div className={joinClasses(EDITOR_FLEX_GROW_1, EDITOR_MIN_W_0)}>
                            <button
                                type="button"
                                className={EDITOR_CHOICE_TOGGLE}
                                aria-expanded={expanded}
                                aria-controls={bodyId}
                                onClick={onToggleExpanded}
                            >
                                <span className={EDITOR_TEXT_TRUNCATE} title={choice.label || choice.id}>{choice.label || choice.id}</span>
                            </button>
                        </div>
                        <div className={EDITOR_FLEX_SHRINK_0}>{actions}</div>
                    </div>
                    <div id={bodyId} hidden={!expanded}>
                        {body}
                    </div>
                </>
            ) : (
                body
            )}
        </div>
    );
}

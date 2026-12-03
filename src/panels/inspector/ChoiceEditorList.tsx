import { useEffect, useState } from 'react';

import PanelHeaderCollapseCarets from '../../lib/PanelHeaderCollapseCarets.js';
import {
    EDITOR_CARD,
    EDITOR_CARD_BODY,
    EDITOR_CARD_HEADER,
    EDITOR_FLEX_BETWEEN,
    EDITOR_FLEX_ROW,
    EDITOR_FLEX_SHRINK_0,
    EDITOR_HIDDEN,
    EDITOR_BTN_PANEL_ADD_CHOICE,
    EDITOR_EMPTY_STATE,
    EDITOR_LIST,
    EDITOR_MIN_W_0,
    EDITOR_MUTED,
    EDITOR_SCROLL,
    EDITOR_SPACING_MT_3,
    EDITOR_SPACING_PX_3,
    EDITOR_SPACING_PY_3,
    joinClasses,
} from '../../ui/editorClasses.js';
import { EditorIconButton } from '../../ui/primitives.js';
import ChoiceEditorCard from './ChoiceEditorCard.js';
import type { ChoiceEditorSharedProps } from './types.js';

function choicePanelTitle(onlyChoiceId: string | null | undefined, multiple: boolean): string {
    if (onlyChoiceId) return 'Choice properties';
    return multiple ? 'Routes' : 'Choices';
}

export default function ChoiceEditorList({
    tree,
    selectedNode,
    focusChoiceId,
    isPublished,
    onAddChoice,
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
    collapsibleChoices = false,
    onlyChoiceId,
}: Readonly<ChoiceEditorSharedProps & {
    onAddChoice: () => void;
    collapsibleChoices?: boolean;
}>) {
    const choices = selectedNode.choices ?? [];
    const [choicesExpanded, setChoicesExpanded] = useState(true);
    const usedChoiceTypeIds = new Set(choices.map((choice) => choice.id));
    const [expandedChoiceId, setExpandedChoiceId] = useState<string | null>(null);

    useEffect(() => {
        setExpandedChoiceId(null);
    }, [selectedNode.id]);

    return (
        <div className={joinClasses(EDITOR_CARD, EDITOR_SPACING_MT_3)}>
            <div className={joinClasses(EDITOR_CARD_HEADER, EDITOR_FLEX_BETWEEN)}>
                <div className={joinClasses(EDITOR_FLEX_ROW, EDITOR_MIN_W_0)}>
                    <span className="graph-editor-text--semibold">{choicePanelTitle(onlyChoiceId, selectedNode.response?.type === 'multiple')}</span>
                    <PanelHeaderCollapseCarets
                        expanded={choicesExpanded}
                        onToggle={() => setChoicesExpanded((v) => !v)}
                    />
                </div>
                <div className={joinClasses(EDITOR_FLEX_ROW, EDITOR_FLEX_SHRINK_0)}>
                    {!onlyChoiceId ? <EditorIconButton
                        className={joinClasses(
                            EDITOR_FLEX_SHRINK_0,
                            EDITOR_BTN_PANEL_ADD_CHOICE,
                            isPublished ? 'graph-editor-btn--disabled' : 'graph-editor-btn--primary',
                        )}
                        aria-label="Add choice"
                        title="Add choice"
                        disabled={isPublished}
                        onClick={onAddChoice}
                    >
                        +
                    </EditorIconButton> : null}
                </div>
            </div>
            <div
                className={joinClasses(EDITOR_CARD_BODY, 'graph-editor-panel-content', 'graph-editor-card__body--flush', !choicesExpanded && EDITOR_HIDDEN)}
                aria-hidden={!choicesExpanded}
            >
                {choices.length === 0 ? (
                    <div className={joinClasses(EDITOR_MUTED, EDITOR_EMPTY_STATE, 'graph-editor-text--sm', EDITOR_SPACING_PY_3, EDITOR_SPACING_PX_3)}>
                        <em>No choices</em>
                    </div>
                ) : (
                    <div className={joinClasses(EDITOR_LIST, EDITOR_SCROLL, 'overflow-auto-max-h-320')}>
                        {choices.map((choice, index) => !onlyChoiceId || choice.id === onlyChoiceId ? (
                            <ChoiceEditorCard
                                key={choice.id}
                                choice={choice}
                                tree={tree}
                                selectedNode={selectedNode}
                                focusChoiceId={focusChoiceId}
                                onlyChoiceId={onlyChoiceId}
                                isPublished={isPublished}
                                canMoveUp={index > 0}
                                canMoveDown={index < choices.length - 1}
                                usedChoiceTypeIds={usedChoiceTypeIds}
                                onUpdateSelectedNode={onUpdateSelectedNode}
                                onDeleteChoice={onDeleteChoice}
                                onMoveChoice={onMoveChoice}
                                onSetChoiceTarget={onSetChoiceTarget}
                                onSetChoiceOutcome={onSetChoiceOutcome}
                                onSetChoiceType={onSetChoiceType}
                                choiceTypes={choiceTypes}
                                outcomeOptions={outcomeOptions}
                                hideOutcomeField={hideOutcomeField}
                                renderChoiceKey={renderChoiceKey}
                        renderChoiceLabel={renderChoiceLabel}
                        renderChoiceMatch={renderChoiceMatch}
                                renderExtraChoiceFields={renderExtraChoiceFields}
                                onFocusChoice={onFocusChoice}
                                collapsible={collapsibleChoices}
                                expanded={expandedChoiceId === choice.id}
                                onToggleExpanded={() =>
                                    setExpandedChoiceId((current) => (current === choice.id ? null : choice.id))
                                }
                            />
                        ) : null)}
                    </div>
                )}
            </div>
        </div>
    );
}

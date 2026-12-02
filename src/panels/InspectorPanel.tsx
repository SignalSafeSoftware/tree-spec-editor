/**
 * Inspector panel for the TreeSpec graph editor.
 *
 * Renders a **Required** card (Type, Prompt, optional prompt/node-field slots) and a **Choices**
 * card (list-group rows with Label / Next / Outcome / delete). Hosts inject project-specific UI through optional render-prop slots:
 *
 *   - `outcomeOptions`: override the END-transition outcome `<select>` options
 *     (default = the three canonical `TerminalOutcome` values from `@signalsafe/tree-spec`).
 *   - `hideOutcomeField`: hide the outcome `<select>` entirely when the host manages outcomes
 *     elsewhere.
 *   - `renderPromptField`: replace the default prompt textarea with host-defined UI.
 *   - `renderExtraNodeFields`: render additional UI below the prompt field, scoped to the
 *     currently-selected node.
 *   - `renderExtraChoiceFields`: render additional UI below each choice card.
 *   - `choiceTypes` / `onSetChoiceType`: host-defined choice type catalog (stable ids).
 */
import ChoiceEditorList from './inspector/ChoiceEditorList.js';
import RequiredNodeCard from './inspector/RequiredNodeCard.js';
import { EDITOR_EMPTY_STATE, EDITOR_MUTED, EDITOR_SELECTION_INSPECTOR, joinClasses } from '../ui/editorClasses.js';
import {
    DEFAULT_OUTCOME_OPTIONS,
    DEFAULT_TYPE_HELPER_TEXT,
    type InspectorPanelProps,
} from './inspector/types.js';

export {
    DEFAULT_OUTCOME_OPTIONS,
    type ChoiceTypeOption,
    type InspectorChoiceRenderContext,
    type InspectorNodeRenderContext,
    type InspectorPanelProps,
} from './inspector/types.js';

export default function InspectorPanel({
    tree,
    selectedNode,
    focusChoiceId = null,
    isPublished = false,
    onUpdateSelectedNode,
    onAddChoice,
    onDeleteChoice,
    onMoveChoice,
    onSetChoiceTarget,
    onSetChoiceOutcome,
    outcomeOptions = DEFAULT_OUTCOME_OPTIONS,
    hideOutcomeField = false,
    renderPromptField,
    renderTypeField,
    renderExtraNodeFields,
    renderAnswerOptions,
    renderExtraChoiceFields,
    renderChoiceMatch,
    renderChoiceLabel,
    renderChoiceKey,
    choiceTypes,
    onSetChoiceType,
    title = 'Required',
    emptyStateText = 'Select a node to edit it.',
    typeHelperText = DEFAULT_TYPE_HELPER_TEXT,
    onDeleteSelectedNode,
    onFocusChoice,
    collapsibleChoices,
    selectionInspector = false,
    hideResponseFields = false,
}: Readonly<InspectorPanelProps>) {
    const focusedChoice = selectionInspector && selectedNode?.choices.some(choice => choice.id === focusChoiceId);
    return (
        <div className={selectionInspector ? EDITOR_SELECTION_INSPECTOR : undefined}>
            {selectedNode ? (
                <>
                    {!focusedChoice ? <RequiredNodeCard
                        tree={tree}
                        selectedNode={selectedNode}
                        isPublished={isPublished}
                        title={title}
                        typeHelperText={typeHelperText}
                        onUpdateSelectedNode={onUpdateSelectedNode}
                        onDeleteSelectedNode={onDeleteSelectedNode}
                        renderTypeField={renderTypeField}
                        renderPromptField={renderPromptField}
                        renderExtraNodeFields={renderExtraNodeFields}
                        renderAnswerOptions={renderAnswerOptions}
                        hideResponseFields={hideResponseFields}
                    /> : null}
                    {!selectionInspector || focusedChoice ? <ChoiceEditorList
                        tree={tree}
                        selectedNode={selectedNode}
                        focusChoiceId={focusChoiceId}
                        isPublished={isPublished}
                        onAddChoice={onAddChoice}
                        onUpdateSelectedNode={onUpdateSelectedNode}
                        onDeleteChoice={onDeleteChoice}
                        onMoveChoice={onMoveChoice}
                        onSetChoiceTarget={onSetChoiceTarget}
                        onSetChoiceOutcome={onSetChoiceOutcome}
                        outcomeOptions={outcomeOptions}
                        hideOutcomeField={hideOutcomeField}
                        renderChoiceKey={renderChoiceKey}
                        renderChoiceLabel={renderChoiceLabel}
                        renderChoiceMatch={renderChoiceMatch}
                                renderExtraChoiceFields={renderExtraChoiceFields}
                        choiceTypes={choiceTypes}
                        onSetChoiceType={onSetChoiceType}
                        onFocusChoice={onFocusChoice}
                        onlyChoiceId={selectionInspector ? focusChoiceId : undefined}
                        collapsibleChoices={selectionInspector ? false : collapsibleChoices}
                    /> : null}
                </>
            ) : (
                <div className={joinClasses(EDITOR_MUTED, EDITOR_EMPTY_STATE)}><em>{emptyStateText}</em></div>
            )}
        </div>
    );
}

import ChoiceOutlineRows from './ChoiceOutlineRows.js';
import { useEffect, useId, useState } from 'react';
import type { EditorNode } from '@signalsafe/tree-spec-editor-core';
import { EditorIconButton } from '../ui/primitives.js';
import {
    EDITOR_PROMPT_ICON,
    EDITOR_TEXT_TRUNCATE,
    EDITOR_OUTLINE_NODE,
    EDITOR_OUTLINE_ROW,
    EDITOR_OUTLINE_TOGGLE,
    EDITOR_OUTLINE_SELECT,
    EDITOR_OUTLINE_CHILDREN,
    joinClasses,
} from '../ui/editorClasses.js';

export interface NodeChoiceOutlineProps {
    node: EditorNode;
    active: boolean;
    focusChoiceId?: string | null;
    searching: boolean;
    readOnly: boolean;
    onSelectNode: () => void;
    onSelectChoice?: (choiceId: string) => void;
    onAddChoice?: () => void;
    onDeleteNode?: () => void;
    onDuplicateNode?: () => void;
    onDeleteChoice?: (choiceId: string) => void;
    onReorderChoice?: (choiceId: string, index: number) => void;
}

/** Node/choice containment only: graph connections remain on the canvas, including cycles. */
export default function NodeChoiceOutline({
    node,
    active,
    focusChoiceId,
    searching,
    readOnly,
    onSelectNode,
    onSelectChoice,
    onAddChoice,
    onDeleteNode,
    onDuplicateNode,
    onReorderChoice,
    onDeleteChoice,
}: Readonly<NodeChoiceOutlineProps>) {
    const [expanded, setExpanded] = useState(active);
    const groupId = useId();
    useEffect(() => {
        if (active) setExpanded(true);
    }, [active, focusChoiceId]);
    const open = expanded || searching;
    const nodeSelected = active && !focusChoiceId;
    return (
        <div className={EDITOR_OUTLINE_NODE}>
            <div
                className={joinClasses(
                    EDITOR_OUTLINE_ROW,
                    nodeSelected && 'graph-editor-list__item--selected',
                )}
            >
                <button
                    type="button"
                    className={EDITOR_OUTLINE_TOGGLE}
                    aria-label={`${open ? 'Collapse' : 'Expand'} node ${node.id}`}
                    aria-expanded={open}
                    aria-controls={groupId}
                    onClick={() => setExpanded((value) => !value)}
                >
                    <span
                        className={`graph-editor-outline-icon graph-editor-outline-icon--${open ? 'down' : 'right'}`}
                        aria-hidden="true"
                    />
                </button>
                <button
                    type="button"
                    className={joinClasses(EDITOR_OUTLINE_SELECT, EDITOR_TEXT_TRUNCATE)}
                    title={node.id}
                    aria-current={nodeSelected ? 'true' : undefined}
                    onClick={() => {
                        setExpanded(true);
                        onSelectNode();
                    }}
                >
                    {node.type === 'prompt' ? (
                        <span
                            className={EDITOR_PROMPT_ICON}
                            role="img"
                            aria-label="Prompt"
                            title="Prompt"
                        />
                    ) : null}
                    {node.id}
                </button>
                {nodeSelected ? <div className="graph-editor-outline-actions">
                {onDuplicateNode ? (
                    <EditorIconButton
                        className="graph-editor-outline-action"
                        aria-label={`Duplicate node ${node.id}`}
                        title="Duplicate node"
                        disabled={readOnly}
                        onClick={onDuplicateNode}
                    >
                        <span
                            className="graph-editor-outline-icon graph-editor-outline-icon--duplicate"
                            aria-hidden="true"
                        />
                    </EditorIconButton>
                ) : null}
                {onAddChoice ? (
                    <EditorIconButton
                        className="graph-editor-outline-action"
                        aria-label={`Add choice to ${node.id}`}
                        title="Add choice"
                        disabled={readOnly}
                        onClick={onAddChoice}
                    >
                        <span
                            className="graph-editor-outline-icon graph-editor-outline-icon--add"
                            aria-hidden="true"
                        />
                    </EditorIconButton>
                ) : null}
                {onDeleteNode ? (
                    <EditorIconButton
                        className="graph-editor-outline-action graph-editor-btn--danger"
                        aria-label={`Delete node ${node.id}`}
                        title="Delete node"
                        disabled={readOnly}
                        onClick={onDeleteNode}
                    >
                        <span
                            className="graph-editor-outline-icon graph-editor-outline-icon--delete"
                            aria-hidden="true"
                        />
                    </EditorIconButton>
                ) : null}
                </div> : null}
            </div>
            <ul
                id={groupId}
                hidden={!open}
                className={EDITOR_OUTLINE_CHILDREN}
                aria-label={`Choices for ${node.id}`}
            >
                <ChoiceOutlineRows
                    choices={node.choices}
                    selectedId={active ? focusChoiceId : null}
                    readOnly={readOnly}
                    onSelect={onSelectChoice}
                    onReorder={onReorderChoice}
                    onDelete={active ? onDeleteChoice : undefined}
                />
            </ul>
        </div>
    );
}

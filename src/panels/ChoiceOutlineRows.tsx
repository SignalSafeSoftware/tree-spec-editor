import { ChoiceOutlineActions } from './ChoiceOutlineActions.js';
import { useRef, useState } from 'react';
import type { EditorChoice } from '@signalsafe/tree-spec-editor-core';
import { EDITOR_OUTLINE_CHOICE, EDITOR_TEXT_TRUNCATE, joinClasses } from '../ui/editorClasses.js';

export interface ChoiceOutlineRowsProps {
    choices: readonly EditorChoice[];
    selectedId?: string | null;
    readOnly: boolean;
    onSelect?: (id: string) => void;
    onDelete?: (id: string) => void;
    onReorder?: (id: string, index: number) => void;
}

/** Only an explicit choice-grip drag can reorder this node's own children. */
export default function ChoiceOutlineRows({
    choices,
    selectedId,
    readOnly,
    onSelect,
    onReorder,
    onDelete,
}: Readonly<ChoiceOutlineRowsProps>) {
    const dragged = useRef<string | null>(null);
    const [dropId, setDropId] = useState<string | null>(null);
    const canReorder = !readOnly && Boolean(onReorder);
    function clearDrag() {
        dragged.current = null;
        setDropId(null);
    }
    return (
        <>
            {choices.map((choice, index) => (
                <li
                    key={choice.id}
                    className={joinClasses(
                        'graph-editor-outline-choice-row',
                        selectedId === choice.id && 'graph-editor-list__item--selected',
                        dropId === choice.id && 'graph-editor-choice-drop-target',
                    )}
                    onDragOver={(event) => {
                        if (!canReorder || !dragged.current) return;
                        event.preventDefault();
                        event.dataTransfer.dropEffect = 'move';
                        setDropId(choice.id);
                    }}
                    onDrop={(event) => {
                        if (!onReorder || readOnly || !dragged.current) return;
                        event.preventDefault();
                        const id = dragged.current;
                        clearDrag();
                        onReorder(id, index);
                    }}
                >
                    {onReorder ? (
                        <button
                            type="button"
                            className="graph-editor-choice-drag-handle graph-editor-outline-choice-grip"
                            aria-label={`Reorder choice ${choice.id}`}
                            title="Drag to reorder; use Up/Down arrows with the keyboard"
                            disabled={!canReorder}
                            draggable={canReorder}
                            onDragStart={(event) => {
                                if (!canReorder) {
                                    event.preventDefault();
                                    return;
                                }
                                dragged.current = choice.id;
                                event.dataTransfer.effectAllowed = 'move';
                                event.dataTransfer.setData('text/plain', choice.id);
                                onSelect?.(choice.id);
                            }}
                            onDragEnd={clearDrag}
                            onKeyDown={(event) => {
                                if (
                                    !canReorder ||
                                    (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')
                                )
                                    return;
                                event.preventDefault();
                                const target = index + (event.key === 'ArrowUp' ? -1 : 1);
                                if (target < 0 || target >= choices.length) return;
                                onReorder(choice.id, target);
                            }}
                        >
                            <span className="graph-editor-icon--grip" aria-hidden="true">
                                ⋮⋮
                            </span>
                        </button>
                    ) : null}
                    <button
                        type="button"
                        className={joinClasses(EDITOR_OUTLINE_CHOICE, EDITOR_TEXT_TRUNCATE)}
                        title={choice.id}
                        aria-current={selectedId === choice.id ? 'true' : undefined}
                        onClick={() => onSelect?.(choice.id)}
                    >
                        <span
                            className="graph-editor-outline-icon graph-editor-outline-icon--choice"
                            aria-hidden="true"
                            title="Choice"
                        />
                        {choice.id}
                    </button>
                    {selectedId === choice.id ? <ChoiceOutlineActions id={choice.id} index={index} count={choices.length}
                        readOnly={readOnly} onReorder={onReorder} onDelete={onDelete} /> : null}
                </li>
            ))}
        </>
    );
}

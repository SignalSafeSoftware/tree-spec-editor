import { EditorIconButton } from '../ui/primitives.js';

export interface ChoiceOutlineActionsProps {
    id: string;
    index: number;
    count: number;
    readOnly: boolean;
    onReorder?: (id: string, index: number) => void;
    onDelete?: (id: string) => void;
}

export function ChoiceOutlineActions({ id, index, count, readOnly, onReorder, onDelete }: Readonly<ChoiceOutlineActionsProps>) {
    return <div className="graph-editor-outline-actions">
        {onReorder ? <>
            <EditorIconButton className="graph-editor-outline-action" title="Move choice up" aria-label="Move choice up"
                disabled={readOnly || index === 0} onClick={() => onReorder(id, index - 1)}>
                <span className="graph-editor-outline-icon graph-editor-outline-icon--move-up" aria-hidden="true" />
            </EditorIconButton>
            <EditorIconButton className="graph-editor-outline-action" title="Move choice down" aria-label="Move choice down"
                disabled={readOnly || index === count - 1} onClick={() => onReorder(id, index + 1)}>
                <span className="graph-editor-outline-icon graph-editor-outline-icon--move-down" aria-hidden="true" />
            </EditorIconButton>
        </> : null}
        {onDelete ? <EditorIconButton className="graph-editor-outline-action graph-editor-btn--danger" title="Delete choice" aria-label="Delete choice"
            disabled={readOnly} onClick={() => onDelete(id)}>
            <span className="graph-editor-outline-icon graph-editor-outline-icon--delete" aria-hidden="true" />
        </EditorIconButton> : null}
    </div>;
}

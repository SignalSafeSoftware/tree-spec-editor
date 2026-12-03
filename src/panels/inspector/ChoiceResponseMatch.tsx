import type {EditorChoice, EditorNode} from '@signalsafe/tree-spec-editor-core';

function otherwiseChoice(item: EditorChoice, choiceId: string): EditorChoice {
    if (item.id === choiceId) return {...item, match: {otherwise: true}};
    if (item.match && 'otherwise' in item.match) return {...item, match: {selected: []}};
    return item;
}

export default function ChoiceResponseMatch({node, choice, disabled, update}: Readonly<{node: EditorNode; choice: EditorChoice; disabled: boolean; update: (patch: Partial<EditorNode>) => void}>) {
    if (node.response?.type !== 'multiple') return null;
    const selected = choice.match && 'selected' in choice.match ? choice.match.selected : [];
    const otherwise = Boolean(choice.match && 'otherwise' in choice.match);
    function setMatch(ids: string[]) {
        update({choices: node.choices.map(item => item.id === choice.id ? {...item, match: {selected: ids}} : item)});
    }
    return <fieldset disabled={disabled}>
        <legend>Match answers for {choice.label || choice.id}</legend>
        <label><input type="checkbox" checked={otherwise} onChange={event => {
            if (!event.target.checked) {setMatch([]); return;}
            update({choices: node.choices.map(item => otherwiseChoice(item, choice.id))});
        }} /> Otherwise (all unmatched combinations)</label>
        {!otherwise && <>
            <p>Match exactly these options. Order does not matter. No options means an empty answer.</p>
            {node.response.options.map(option => <div key={option.id}><label><input type="checkbox" checked={selected.includes(option.id)} onChange={event => setMatch(event.target.checked ? [...selected, option.id] : selected.filter(id => id !== option.id))} /> {option.label}</label></div>)}
        </>}
    </fieldset>;
}

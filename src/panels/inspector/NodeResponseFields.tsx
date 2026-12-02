import type { ReactNode } from 'react';
import { safeUUID } from '@signalsafe/tree-spec';
import type { EditorNode } from '@signalsafe/tree-spec-editor-core';
import { EditorButton, EditorField, EditorInput, EditorLabel, EditorSelect } from '../../ui/primitives.js';

export default function NodeResponseFields({node, disabled, update, optionsEditor}: Readonly<{optionsEditor?: ReactNode; node: EditorNode; disabled: boolean; update: (patch: Partial<EditorNode>) => void}>) {
    const response = node.response;
    function changeType(type: string) {
        if (type === 'multiple') {
            update({response: {type: 'multiple', options: node.choices.map(choice => ({id: choice.id, label: choice.label}))}, choices: node.choices.map((choice, index) => ({...choice, match: index === node.choices.length - 1 ? {otherwise: true} : {selected: [choice.id]}}))});
        } else {
            update({response: {type: 'single'}, choices: node.choices.map(({match: _match, ...choice}) => choice)});
        }
    }
    return <>
        <EditorField><EditorLabel>Response type</EditorLabel><EditorSelect aria-label="Response type" disabled={disabled} value={response?.type ?? 'single'} onChange={event => changeType(event.target.value)}>
            <option value="single">Choose one</option><option value="multiple">Select multiple</option>
        </EditorSelect></EditorField>
        {response?.type === 'multiple' && (optionsEditor ?? <fieldset disabled={disabled}>
            <legend>Answer options</legend>
            <p>Learners select any combination, then submit. Routes below match the exact set.</p>
            {response.options.map((option, index) => <EditorField key={option.id}>
                <EditorLabel htmlFor={`answer-${node.id}-${option.id}`}>Option {index + 1}</EditorLabel>
                <EditorInput id={`answer-${node.id}-${option.id}`} value={option.label} onChange={event => update({response: {...response, options: response.options.map(item => item.id === option.id ? {...item, label: event.target.value} : item)}})} />
                <EditorButton aria-label={`Remove option ${index + 1}`} disabled={node.choices.some(choice => choice.match && 'selected' in choice.match && choice.match.selected.includes(option.id))} title="Remove this option from routing rules before deleting it" onClick={() => update({response: {...response, options: response.options.filter(item => item.id !== option.id)}})}>Remove</EditorButton>
            </EditorField>)}
            <EditorButton onClick={() => update({response: {...response, options: [...response.options, {id: safeUUID(), label: `Option ${response.options.length + 1}`}]}})}>Add answer option</EditorButton>
        </fieldset>)}
    </>;
}

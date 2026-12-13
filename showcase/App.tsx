import { useMemo, useState } from 'react';
import { ScenarioGraphDraftEditor } from '@signalsafe/learning-react/scenarios/ScenarioGraphDraftEditor';
import { LearningAppearanceContext } from '@signalsafe/learning-react/authoring/LearningAppearance';
import type { TreeSpecWire } from '@signalsafe/tree-spec';
import { useShowcaseTheme } from './useShowcaseTheme';
import '@signalsafe/content-editor-react/styles.css';
import '@signalsafe/tree-spec-editor-theme-bootstrap/styles.css';
import 'reactflow/dist/style.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './showcase.css';

const initial: TreeSpecWire = {
    start_node: 'request',
    nodes: {
        request: {
            type: 'prompt',
            prompt: 'A message from a new number asks you to approve an urgent payment. What do you do?',
            choices: [
                { id: 'verify', label: 'Call the requester using a number I already trust' },
                { id: 'respond', label: 'Reply to the message and ask for payment details' },
            ],
        },
    },
    transitions: [
        { from: ['request', 'verify'], to: 'END', outcome: 'safe' },
        { from: ['request', 'respond'], to: 'END', outcome: 'compromised' },
    ],
};

/** Demonstration host only: reuse the maintained scenario graph composition without copying it. */
export function App() {
    const [value, setValue] = useState(initial);
    const [status, setStatus] = useState('');
    const { site, colorScheme, ready, error } = useShowcaseTheme();
    const appearance = useMemo(
        () => ({
            colorScheme,
            editorTheme: site,
            editorStatus: (
                <>
                    {status && <output>{status}</output>}
                    <nav aria-label="Project links">
                        <a href="https://github.com/SignalSafeSoftware/tree-spec-editor">
                            Repository
                        </a>
                        <a href="https://github.com/SignalSafeSoftware/tree-spec-editor/blob/main/README.md">
                            Documentation
                        </a>
                        <a href="https://www.npmjs.com/package/@signalsafe/tree-spec-editor">
                            npm
                        </a>
                    </nav>
                </>
            ),
        }),
        [colorScheme, site, status],
    );
    if (!ready) return <output className="d-block">Loading editor theme…</output>;
    return (
        <LearningAppearanceContext.Provider value={appearance}>
            {error && <p role="alert">{error}</p>}
            <main>
                <ScenarioGraphDraftEditor
                    value={value}
                    onChange={setValue}
                    readOnly={false}
                    info={{
                        name: 'TreeSpec graph editor',
                        scenarioId: 'demo',
                        versionId: 'draft',
                        createdAt: null,
                        updatedAt: null,
                    }}
                    onSaveDraft={async () => {
                        setStatus('Sample draft saved in this tab.');
                    }}
                />
            </main>
        </LearningAppearanceContext.Provider>
    );
}

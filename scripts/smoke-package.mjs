import { runSmokePackage } from './smoke-package-lib.mjs';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const canvasArchive = new URL(
    `../${pkg.devDependencies['@signalsafe/tree-spec-editor-react'].slice('file:'.length)}`,
    import.meta.url,
);

runSmokePackage({
    runtimeChecks: [{ subpath: '.', exports: ['EdgesPanel', 'InspectorPanel', 'default'] }],
    typecheckSubpaths: ['.'],
    consumerCohorts: [
        ['18.0.0', '18.3.31', '18.3.7', '5.9.3'],
        ['18.0.0', '18.3.31', '18.3.7', '7.0.2'],
        ['19.3.1', '19.3.3', '19.3.0', '5.9.3'],
        ['19.3.1', '19.3.3', '19.3.0', '7.0.2'],
    ].map(([react, types, domTypes, typescript]) => ({
        name: `React ${react} / TypeScript ${typescript}`,
        dependencies: { react, 'react-dom': react },
        devDependencies: { '@types/react': types, '@types/react-dom': domTypes, typescript },
    })),
    dependencyArtifacts: {
        '@signalsafe/tree-spec-editor-react': `file:${fileURLToPath(canvasArchive)}`,
    },
    typecheckSource: `
import TreeSpecGraphEditor, {
    NodesPanel,
    IssuesPanel,
    ToolbarPanel,
    type EditorTree,
    type GraphSelection,
} from '@signalsafe/tree-spec-editor';
import {
    useTreeSpecEditor,
    type TreeSpecEditorAdapter,
    type UseTreeSpecEditorOptions,
    type UseTreeSpecEditorResult,
} from '@signalsafe/tree-spec-editor-react';

const tree: EditorTree = {
    start_node: 'request',
    nodes: { request: { id: 'request', type: 'prompt', prompt: 'Choose', choices: [] } },
    transitions: [],
};
let selection: GraphSelection = { kind: null, id: null };
const onSelect = (next: GraphSelection) => { selection = next; };
export const canvas = <TreeSpecGraphEditor tree={tree} onChange={next => { tree.nodes = next.nodes; }} selected={selection} onSelect={onSelect} />;
export const nodes = <NodesPanel tree={tree} nodeSearch="" selection={selection} showMiniMap={false} onNodeSearchChange={() => {}} onNodeSelect={() => {}} onShowMiniMapChange={() => {}} />;
export const issues = <IssuesPanel issues={[]} lastValidatedAt={null} onSelectIssue={() => {}} issueSearch="" onIssueSearchChange={() => {}} />;
export const toolbar = <ToolbarPanel items={[]} />;
const adapter: TreeSpecEditorAdapter = {
    getVersion: async () => null,
    updateVersion: async () => {},
};
const options: UseTreeSpecEditorOptions = { adapter, entityId: 'fixture' };
export function PublicEditorComposition() {
    const editor: UseTreeSpecEditorResult = useTreeSpecEditor(options);
    return <TreeSpecGraphEditor tree={editor.tree ?? tree} onChange={editor.actions.setTree}
        selected={editor.selection} onSelect={editor.actions.setSelection}
        onChoiceSelect={editor.actions.selectChoice} readOnly={editor.readOnly} />;
}
`,
});

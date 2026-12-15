import { runSmokePackage } from './smoke-package-lib.mjs';
import { fileURLToPath } from 'node:url';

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
        '@signalsafe/tree-spec-editor-react': `file:${fileURLToPath(new URL('../vendor/npm/signalsafe-tree-spec-editor-react-0.4.0.tgz', import.meta.url))}`,
    },
    typecheckSource: `
import TreeSpecGraphEditor, {
    NodesPanel,
    IssuesPanel,
    ToolbarPanel,
    type EditorTree,
    type GraphSelection,
} from '@signalsafe/tree-spec-editor';
import { Background, Controls, ReactFlow } from '@xyflow/react';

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
export const flow = <ReactFlow nodes={[]} edges={[]}><Background /><Controls /></ReactFlow>;
`,
});

import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const showcaseRoot = dirname(fileURLToPath(import.meta.url));
const library = JSON.parse(readFileSync(resolve(showcaseRoot, '../package.json'), 'utf8'));
const showcase = JSON.parse(readFileSync(resolve(showcaseRoot, 'package.json'), 'utf8'));
assert.equal(showcase.private, true, 'The gallery is a private consumer project');
assert.ok(
    !library.dependencies?.['@signalsafe/learning-react'] &&
        !library.devDependencies?.['@signalsafe/learning-react'],
    'Keep the Node 24 demonstration host outside the reusable library dependency graph',
);
// Keep the checked-in browser bundle tied to its audited exact dependency.
for (const asset of ['jsoneditor.min.js', 'jsoneditor.min.css', 'img/jsoneditor-icons.svg']) {
    assert.deepEqual(
        readFileSync(resolve(showcaseRoot, 'public/jsoneditor', asset)),
        readFileSync(resolve(showcaseRoot, 'node_modules/jsoneditor/dist', asset)),
        `Vendored JSONEditor differs from the audited dependency: ${asset}`,
    );
}
const root = resolve(showcaseRoot, 'dist');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const reference = match[1];
    assert.ok(
        reference && !reference.startsWith('/') && !reference.startsWith('http'),
        'Use project-relative Page assets',
    );
    assert.ok(existsSync(resolve(root, reference)), `Missing Page asset: ${reference}`);
}
for (const asset of ['jsoneditor/jsoneditor.min.js', 'jsoneditor/jsoneditor.min.css'])
    assert.ok(existsSync(resolve(root, asset)), asset);
console.log('TreeSpec editor Page assets verified');

import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import config, { createTestConfig } from '../vitest.config.ts';

test('owned test configuration covers package and tooling while retaining the Node 22 library cohort', () => {
    assert.equal(config.test.environment, 'node');
    assert.deepEqual(config.test.coverage.thresholds, {
        statements: 100, branches: 100, functions: 100, lines: 100, perFile: true,
    });
    const owned = ['src/**', 'scripts/**', 'vitest.config.ts'];
    assert.deepEqual(createTestConfig(false).test.coverage.include, [...owned, 'showcase/*.{ts,tsx,mjs}']);
    assert.deepEqual(createTestConfig(true).test.coverage.include, owned);
    assert.deepEqual(config.test.coverage.include, process.env.LIBRARY_TESTS_ONLY ? owned : [...owned, 'showcase/*.{ts,tsx,mjs}']);
    assert.deepEqual(config.test.coverage.exclude, ['src/**/*.d.ts', 'showcase/*.spec.ts', 'showcase/*.test.ts', 'showcase/playwright.config.ts']);
    assert.deepEqual(config.test.coverage.reporter, ['text', 'json-summary', 'lcov']);
    assert.equal(config.test.coverage.provider, 'v8');
    assert.equal(config.test.coverage.reportsDirectory, 'coverage');
    assert.deepEqual(createTestConfig(false).test.include, ['tests/**/*.test.{ts,mjs}', 'showcase/*.test.ts']);
    assert.deepEqual(createTestConfig(true).test.include, ['tests/**/*.test.{ts,mjs}']);
    const [style, root, subpath] = config.resolve.alias;
    assert.equal(style.find, '@xyflow/react/style.css');
    assert.equal(style.replacement, resolve(import.meta.dirname, 'support/empty-module.ts'));
    assert.equal(root.find, '@signalsafe/tree-spec-editor');
    assert.equal(root.replacement, resolve(import.meta.dirname, '../src/index.ts'));
    assert.equal('@signalsafe/tree-spec-editor/panels/NodesPanel'.replace(subpath.find, subpath.replacement), resolve(import.meta.dirname, '../src/panels/NodesPanel'));
    assert.equal(subpath.find.test('@signalsafe/tree-spec/index'), false);
});


test('the gallery build retains portable relative assets and a single output owner', { skip: Boolean(process.env.LIBRARY_TESTS_ONLY) }, async () => {
    const { default: gallery } = await import('../showcase/vite.config.ts');
    assert.equal(gallery.root, resolve(import.meta.dirname, '../showcase') + '/');
    assert.equal(gallery.base, './');
    assert.equal(gallery.plugins.length, 2);
    assert.equal(gallery.plugins[1].name, 'contract-data');
    assert.deepEqual(gallery.resolve.dedupe, ['react', 'react-dom']);
    const { rolldownOptions, ...buildOptions } = gallery.build;
    assert.equal(rolldownOptions.output.strictExecutionOrder, true);
    assert.deepEqual(buildOptions, { outDir: 'dist', emptyOutDir: true });
});

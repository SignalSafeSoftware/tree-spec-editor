import assert from 'node:assert/strict';
import { test } from 'vitest';
import { contractData } from '../showcase/contractData.ts';

test('contract chunks retain the exact JSON, including escaped patterns and Unicode', () => {
    const plugin = contractData();
    const id = '/contracts/semantics.gen.js';
    const json = JSON.stringify({ pattern: '\\d+é', value: 'x'.repeat(610000) });
    const source = 'const data = JSON.parse(String.raw `' + json + '`);';
    assert.equal(plugin.transform(source, 'other.js'), undefined);
    assert.equal(plugin.transform('small', id), undefined);
    const code = plugin.transform(source, id);
    assert.ok(code.endsWith('JSON.parse(part0+part280000+part560000);'));
    const parts = [0, 280000, 560000].map((start) =>
        JSON.parse(plugin.load(id + '?contract-part=' + start).slice('export default '.length, -1)),
    );
    assert.equal(parts.join(''), json);
    assert.equal(plugin.load(id), undefined);
});

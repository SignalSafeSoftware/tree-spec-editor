// Keep the generated validator and its exact JSON input. Split the literal
// into independently cacheable modules before Vite assigns vendor chunks.
export function contractData() {
    const sections = new Map<string, string>();
    return {
        name: 'contract-data',
        apply: 'build' as const,
        enforce: 'pre' as const,
        transform(code: string, id: string) {
            if (!/\/semantics\.gen\.[tj]s$/.test(id) || code.length < 400_000) return;
            const imports: string[] = [];
            const result = code.replace(/String\.raw\s*`([^`]+)`/u, (_, json: string) => {
                JSON.parse(json);
                const names: string[] = [];
                for (let start = 0; start < json.length; start += 280_000) {
                    const key = id + '?contract-part=' + start;
                    const name = 'part' + start;
                    sections.set(key, 'export default ' + JSON.stringify(json.slice(start, start + 280_000)) + ';');
                    imports.push('import ' + name + ' from ' + JSON.stringify(key) + ';');
                    names.push(name);
                }
                return names.join('+');
            });
            return imports.join('\n') + '\n' + result;
        },
        load(id: string) {
            return sections.get(id);
        },
    };
}

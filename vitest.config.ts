import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const packageRoot = path.dirname(fileURLToPath(import.meta.url));

export function createTestConfig(libraryTestsOnly = Boolean(process.env.LIBRARY_TESTS_ONLY)) {
    return defineConfig({
        oxc: { jsx: { runtime: "automatic", development: false } },
        resolve: {
            dedupe: ["react", "react-dom", "react-test-renderer"],
            alias: [
                {
                    find: "reactflow/dist/style.css",
                    replacement: path.resolve(packageRoot, "tests/support/empty-module.ts"),
                },
                {
                    find: "@signalsafe/tree-spec-editor",
                    replacement: path.resolve(packageRoot, "src/index.ts"),
                },
                {
                    find: /^@signalsafe\/tree-spec-editor\/(.+)$/,
                    replacement: path.resolve(packageRoot, "src") + "/$1",
                },
            ],
        },
        test: {
            environment: "node",
            setupFiles: ["./tests/setup.mjs"],
            maxWorkers: 2,
            include: ["tests/**/*.test.{ts,mjs}", ...(libraryTestsOnly ? [] : ["showcase/*.test.ts"])],
            coverage: {
                provider: "v8",
                include: ["src/**", "scripts/**", "vitest.config.ts", ...(libraryTestsOnly ? [] : ["showcase/*.{ts,tsx,mjs}"])],
                exclude: ["src/**/*.d.ts", "showcase/*.spec.ts", "showcase/*.test.ts", "showcase/playwright.config.ts"],
                reporter: ["text", "json-summary", "lcov"],
                reportsDirectory: "coverage",
                thresholds: {
                    statements: 100,
                    branches: 100,
                    functions: 100,
                    lines: 100,
                    perFile: true,
                },
            },
            server: {
                deps: {
                    inline: [
                        "@signalsafe/tree-spec-editor-core",
                        "@signalsafe/tree-spec-editor-react",
                        "@signalsafe/tree-spec",
                    ],
                },
            },
        },
    });
}

export default createTestConfig();

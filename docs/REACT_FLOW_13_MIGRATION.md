# React Flow 13 migration

Tree Editor 0.6.0 is an **unpublished source candidate**. Its canvas runtime dependency is
`@signalsafe/tree-spec-editor-react` `^0.4.0`; the maintained flow peer is
`@xyflow/react` `^13.1.0`. The peer identity change is deliberately breaking.
React 18 and React 19 remain supported. Panel props, canvas callbacks and graph
serialization retain their existing contracts.

Replace the application's `reactflow` dependency with `@xyflow/react`, and replace
`import 'reactflow/dist/style.css'` with
`import '@xyflow/react/style.css'`. Migrate direct React Flow imports using
the maintained [v12](https://reactflow.dev/learn/troubleshooting/migrate-to-v12)
and [v13](https://reactflow.dev/learn/troubleshooting/migrate-to-v13) guides.
In particular, `ReactFlow` is a named export. Do not install both identities to
retain the old declarations or introduce a global `JSX` namespace shim.

## Source verification before coordinated publication

Canvas must be released before Tree Editor in the future coordinated release.
Until then, development and CI consume the qualified immutable Canvas archive
under `vendor/npm/` as an ordinary `file:` **development** dependency. Its source
and archive identity are recorded beside that archive. Normal `npm ci` validates
the lockfile's archive integrity. Published runtime/peer declarations keep their
portable registry ranges; there are no relative-file runtime dependencies,
dependency overrides, forced peers or claims that a candidate is on npm.

`npm run smoke:package` builds and packs the owning editor, then normally installs
that exact archive and the qualified Canvas archive into a disposable consumer.
It uses strict peer resolution, audits the complete resolved graph, checks runtime
exports and compiles every shipped declaration plus actual public canvas, panel
and orchestration-hook contracts with `exactOptionalPropertyTypes: true` and
`skipLibCheck: false`. The same packed bytes run through React
18.0.0 (the advertised minimum) and 19.3.1 with TypeScript 5.9.3 and 7.0.2. The
React 18.3.1 source CI cohort repeats the smoke check in an isolated checkout;
the main source cohort uses React 19. The library's own TypeScript
configuration also checks dependency declarations. A regression fixture proves
that an upstream declaration relying on the removed global `JSX` namespace fails
the real installed-consumer check. All 35 Tree Editor declarations remain in
this gate, including declarations not re-exported by the root.

## Public declarations and the private renderer

Canvas exposes TreeSpec domain and React contracts through its package root. Its
normal build packages the complete compiler-resolved public declaration closure;
private renderer declarations are not part of that published type boundary.
Tree Editor retains all of its own declarations. The consumer gate checks every
actually shipped declaration, not a handpicked list of imports. Authored runtime
source and its native coverage remain fully owned and tested.

The public Canvas, panel and hook JSX is checked under both strict compiler
cohorts above. Actual named React Flow components, provider behavior and canvas
interactions remain exercised by runtime/browser checks. They are distinct from
promising that the renderer's own exported TypeScript API supports every host
compiler flag.

Direct imports of raw `@xyflow/react` types still encounter an upstream
[`exactOptionalPropertyTypes` incompatibility](https://github.com/xyflow/xyflow/issues/6038)
with `skipLibCheck: false`. This migration does not fix those upstream types or
advertise that combination for raw Flow consumers. Applications using the public
TreeSpec Canvas/Editor boundary keep their strict flags. Do not patch
`node_modules`, add namespace shims, weaken the host compiler, or remove reachable
public declarations to conceal an exposed dependency contract.

The private showcase consumes qualified candidate archives through its own normal
dependencies. Its exact downstream artifact provenance belongs under `showcase/`,
which is excluded from the published package. Library qualification is separate
from complete gallery, Sonar and default-branch qualification. No source archive
or successful local check publishes a package.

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
exports and compiles every shipped declaration plus actual canvas, panel and React Flow
components with `skipLibCheck: false`. The same packed bytes run through React
18.0.0 (the advertised minimum) and 19.3.1 with TypeScript 5.9.3 and 7.0.2. The
React 18.3.1 source CI cohort repeats the smoke check in an isolated checkout;
the main source cohort uses React 19. The library's own TypeScript
configuration also checks dependency declarations. A regression fixture proves
that an upstream declaration relying on the removed global `JSX` namespace fails
the real installed-consumer check.

The private showcase consumes qualified candidate archives through its own normal
dependencies. Its exact downstream artifact provenance belongs under `showcase/`,
which is excluded from the published package. Library qualification is separate
from complete gallery, Sonar and default-branch qualification. No source archive
or successful local check publishes a package.

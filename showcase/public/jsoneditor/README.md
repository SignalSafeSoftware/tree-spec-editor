# JSONEditor

Pinned npm package jsoneditor@9.10.0, matching the lesson host.
Integrity: sha512-vmVSD3ubZ8jwkiDKVW5MB5ESI/MUm4trVUw5WnT4j5FV6m81liA2YfQ0l84PlN4qJ3DCeYWFWfprOUoCjzkDhQ==

The bundled JavaScript, stylesheet and icon sprite come from the package's dist directory.
See LICENSE for the upstream license. No CDN fetch is needed by this showcase.

The showcase locks this exact package as a development dependency. `check-build.mjs`
compares every vendored asset with that installed dependency before accepting a build;
the required root audit includes its full nested lockfile and transitive versions.

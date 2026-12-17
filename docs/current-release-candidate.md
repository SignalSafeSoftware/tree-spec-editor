# Coordinated release: @signalsafe/tree-spec-editor 0.6.0

This release adopts the maintained React Flow 13 canvas through `@xyflow/react` and `@signalsafe/tree-spec-editor-react` 0.4.1. Hosts update their dependency and stylesheet imports together; the previous React Flow 11 package has no compatibility alias. React 18 and 19 remain supported.

The dependency order is TreeSpec 0.4.7 → editor-core 0.2.8 → editor-react 0.4.1 → editor 0.6.0. The CSS theme remains 0.3.21. The gallery targets the Page and outcome learning package cohort and requires its own final qualification. Hosts retain persistence, authorization, and application fields.

Normal registry dependencies, generated frozen locks, strict installed-consumer checks, full native coverage, package CI and exact-revision Sonar evidence are required before tagging. Publish only with the existing OIDC workflow after successful default-branch checks. Verify the served registry archive before adopting it downstream. Update the existing GitHub Pages gallery after its current dependency cohort passes browser checks.

The user authorized this coordinated publication on 2026-12-16. DeliveryPlus is excluded from SonarCloud; package CI scans are authorized.

## Published library

Version `0.6.0` is publicly available from npm, tagged `v0.6.0` at
`5afae02e03f9127636b0ed1052a44b9bf6d25672` after
[PR 77](https://github.com/SignalSafeSoftware/tree-spec-editor/pull/77) and
[OIDC publication](https://github.com/SignalSafeSoftware/tree-spec-editor/actions/runs/49925341497).
The served archive matches the approved SHA256
`474de32a19b59794c36310fb180387d87519f40ef04b5db330782f014cee0f19`.

The private gallery update is a subsequent repository change. It must install
its complete published Learning React cohort and pass its own browser/deployment
checks before the updated site is claimed. These documentation changes do not
replace the published library archive or tag.

See [migration](REACT_FLOW_13_MIGRATION.md) and [release gates](../RELEASING.md).

## Historical release and state record


The previous snapshot below is retained for context; its version and publication
status statements apply to that earlier snapshot.

### Release candidate: @signalsafe/tree-spec-editor 0.5.1

The published baseline is 0.4.1. This deliberate pre-1.0 minor release removes the public `AppearancePanel` / `AppearancePanelProps` names and exports `EdgesPanel` / `EdgesPanelProps`. Update direct imports and JSX in DeliveryPlus and AdventureStories before adopting; no compatibility aliases are provided. The existing appearance slot, selected-choice edge controls, published inspection protections and React 18 / React Flow 11 compatibility remain.

The candidate reconciles preserved uncommitted editor work with current remote refactors and reviewed dependency PRs. The UI package remains domain-neutral; hosts retain persistence, permissions, simulator state, application properties and injected field controls. This release adds no general property-editor feature family.

Strict types, package tests and packed consumer checks must validate the actual new export. The coordinated registry dependency order is TreeSpec 0.4.5, editor-core 0.2.4, editor-react 0.3.4, then editor 0.5.1; compatible theme 0.3.8 remains CSS-only. Versions and lockfiles are finalized against real published upstream archives before downstream publication. Existing CI, Sonar and immutable tag checks remain enforced; see [release gates](../RELEASING.md).

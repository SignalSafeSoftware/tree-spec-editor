## 0.6.0 — 2026-12-16

- Replace the `reactflow` 11 peer with maintained `@xyflow/react` `^13.1.0` and require the existing Canvas runtime dependency at `^0.4.1`. Hosts must update the package and its stylesheet import together; no compatibility alias is provided.
- Keep React 18 and 19 supported, and check every shipped declaration plus real public canvas/panel/hook contracts with exact optional properties. Document the private renderer boundary and its separate raw upstream type limitation.
- Published through the existing OIDC workflow after normal registry Canvas resolution and strict installed-archive qualification. The served 0.6.0 archive matches the approved digest; see the [publication record](docs/current-release-candidate.md).

## 0.5.6 — 2026-12-03

Adopt canvas 0.3.9, finish private outline refactors, enforce unexpected-console failures, and use bounded npm-based quality checks. Keep tree selection, choice controls, key renaming, and public optional-property contracts intact.

## 0.5.5 — 2026-12-03

Align node and choice outline actions, expose edge-label wrapping width and remove redundant inspector actions.

# Changelog

## 0.5.4 — 2026-12-02

Add nested choice navigation, key and label render slots, automatic-node support, and bounded panel content.

## 0.5.3 — 2026-11-29

Qualify the editor shell with the rebuilt core 0.2.6 and React owner 0.3.6 on React 18.3.1 and 19.3.1, retaining UI-kit independence.


## 0.5.2 — 2026-11-23

- Publish npm releases through GitHub Actions OIDC trusted publishing.
- Document the designated publisher, validation and token retirement process.

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.5.1] - 2026-11-15

### Tests

- Cover information-panel arrow-key wraparound, Home/End selection and focus, ignored keys, capability removal and independent tab/panel identities. The immutable, unpublished `v0.5.0` candidate failed the existing 80% new-code coverage gate; this replacement keeps that gate and the original tag intact.

### Breaking

- Replace `AppearancePanel` and `AppearancePanelProps` with `EdgesPanel` and `EdgesPanelProps`. Consumers must rename their direct imports and JSX; no compatibility alias remains.

### Changed

- Preserve selected-choice edge context, shared node links, choice inspection and host-owned appearance fields while reconciling existing editor and theme changes.
- Refresh current examples, package exports, dependency verification and release documentation.

## [0.4.1] - 2026-10-21

### Changed

- Disable label/target mutations in published or read-only choice inspectors, retain the inspected draft/history presentation and audit fixes, and align the coordinated editor dependency floors.
- Refresh current README, release preparation and package compatibility documentation.

## [0.4.1+step5.readonly.20261018.1] - 2026-10-18 (local candidate)

- Disable choice Label and Next mutation controls under the existing published/read-only flag; preserve enabled disclosure inspection and default editable controls.
- Hosts can remove blanket disabled fieldsets around editor panels while retaining their own prompt slot permission binding. No props, dependency minors or theme changes.

## [0.4.0] - 2026-10-09

### Added

- `InspectorPanel` `collapsibleChoices` renders each choice as a collapsible card with a label toggle (`graph-editor-choice-toggle`); one card is open at a time and all start collapsed.

### Changed

- Depend on `@signalsafe/tree-spec` `^0.4.1`, `@signalsafe/tree-spec-editor-core` `^0.2.2` and `@signalsafe/tree-spec-editor-react` `^0.3.2` so consumers resolve a single copy of each.

## [0.3.7] - 2026-09-08

### Changed

- Adopt `@signalsafe/tree-spec-editor-core` **^0.2.1** and
  `@signalsafe/tree-spec-editor-react` **^0.3.1** so consumers receive the
  corrected cycle-with-an-exit terminal-path behavior and revision-aware save
  contract.

## [0.3.6] - 2026-08-28

### Changed

- Require `@signalsafe/tree-spec` **^0.3.4**, `@signalsafe/tree-spec-editor-core` **^0.1.6**, and `@signalsafe/tree-spec-editor-react` **^0.2.5**.

## [0.3.5] - 2026-08-28

### Added

- Optional node and transition counts in `GraphEditorInfoPanel`'s property table.
- `renderPromptField`, an inspector extension point that lets host applications replace the default prompt textarea while preserving the selected-node update contract.

### Notes

- Existing hosts retain the default prompt textarea when `renderPromptField` is omitted.

## [0.3.4] - 2026-07-01

### Added

- Semantic class hooks for the choices inspector row layout: `graph-editor-list__item--choice-inspector`, `graph-editor-choice-inspector-header`, and `graph-editor-choice-inspector-actions`.
- Exported the new hooks from the package barrel.
- Tests asserting choice inspector semantic classes render on `ChoiceEditorCard`.

### Notes

- Additive release only — default layout is unchanged when host CSS does not target the new hooks.
- Pairs with `@signalsafe/tree-spec-editor-theme-bootstrap@0.3.2` choice-inspector styling slice.
- Republished under `v0.3.4` after `v0.3.3` was already tagged.

## [0.3.3] - 2026-07-01

### Added

- Semantic class hooks for the choices inspector row layout: `graph-editor-list__item--choice-inspector`, `graph-editor-choice-inspector-header`, and `graph-editor-choice-inspector-actions`.
- Exported the new hooks from the package barrel.
- Tests asserting choice inspector semantic classes render on `ChoiceEditorCard`.

### Notes

- Additive release only — default layout is unchanged when host CSS does not target the new hooks.
- Pairs with `@signalsafe/tree-spec-editor-theme-bootstrap@0.3.1` choice-inspector styling slice.
- Superseded on npm by `0.3.4` (tag collision).

## [0.3.2] - 2026-06-30

### Added

- Semantic icon and empty-state class hooks (`graph-editor-action-icon--*`, `graph-editor-empty-state`, `graph-editor-list__item--with-delete`) for host styling without DOM enhancers.
- Tests and barrel exports for the new hooks.

### Notes

- Additive release only — existing editor screens render unchanged when hooks are not styled.

## [0.3.1] - 2026-06-28

### Fixed

- Updated the editor shell release line to explicitly consume the patched `@signalsafe/tree-spec-editor-react@^0.2.1` package, which removes the React Flow CSS side-effect import from built JavaScript.

### Notes

- No public editor shell API changes.
- No Bootstrap or UI framework dependencies were added.
- Host applications remain responsible for editor styling, including importing `reactflow/dist/style.css` from the host app entrypoint when default React Flow styling is desired.

## [0.3.0] - 2026-06-28

### Changed

- Removed Bootstrap-specific runtime styling assumptions from the tree-spec editor shell.
- Updated the editor shell to use UI-kit-agnostic `graph-editor-*` class hooks.
- Updated internal SignalSafe dependency ranges for the current package release line:
  - `@signalsafe/tree-spec@^0.3.3`
  - `@signalsafe/tree-spec-editor-core@^0.1.4`
  - `@signalsafe/tree-spec-editor-react@^0.2.0`
- Raised the supported Node.js baseline to Node 22.12+.

### Fixed

- Addressed SonarCloud maintainability findings by marking editor shell component props as read-only across panels, modals, inspector fields, toolbar helpers, and UI primitives.
- Addressed SonarCloud consistency findings by using `export…from` for shared toolbar constant re-exports.

### Notes

- This release does not include `react-bootstrap` or `bootstrap`.
- Host applications are responsible for providing styling for the emitted `graph-editor-*` hooks.

## [0.2.3] - 2026-06-26

### Fixed

- Clear monorepo `paths` from standalone `tsconfig.build.json` so local `yarn build` works outside the monorepo.

### Changed

- Standardize development on Yarn 1.22.22 (`packageManager`, README dev commands).
- Bump internal `@signalsafe/*` dependencies to current release ranges.

## [0.2.2] - 2026-06-26

### Added

- `SECURITY.md`, Dependabot, `CHANGELOG.md`, updated [RELEASING.md](./RELEASING.md).
- Expanded React package test coverage.
- Package artifact smoke test (`yarn smoke:package`).

### Changed

- Package metadata and README (Batches 3–4).

### CI

- Checks and tests on every PR; Sonar **`scan`** is label-gated on PRs and runs on tag push and manual dispatch (Batch 1).
- Publish only from manual **`main`** dispatch or **`v*`** tags (not PR labels); publish requires **`checks`**, **`tests`**, and **`scan`**.

[Unreleased]: https://github.com/SignalSafeSoftware/tree-spec-editor/compare/v0.4.0...HEAD
[0.3.7]: https://github.com/SignalSafeSoftware/tree-spec-editor/compare/v0.3.6...v0.3.7
[0.3.6]: https://github.com/SignalSafeSoftware/tree-spec-editor/compare/v0.3.5...v0.3.6
[0.3.5]: https://github.com/SignalSafeSoftware/tree-spec-editor/compare/v0.3.4...v0.3.5
[0.3.1]: https://github.com/SignalSafeSoftware/tree-spec-editor/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/SignalSafeSoftware/tree-spec-editor/compare/v0.2.3...v0.3.0
[0.2.3]: https://github.com/SignalSafeSoftware/tree-spec-editor/releases/tag/v0.2.3
[0.2.2]: https://github.com/SignalSafeSoftware/tree-spec-editor/releases/tag/v0.2.2


## Local multiple-selection implementation

The inspector adds a Response type selector (Choose one / Select multiple), editable answer options, and exact-set/Otherwise matching in each route. Outgoing choice and transition IDs remain stable. Rules are validated by the shared TreeSpec v2 contract; the default remains single choice.

`NodesPanel.showMiniMapControl` defaults to `true`; set it to `false` when placing the mini-map toggle in host settings. An empty tip and hidden toggle omit the footer.

`NodesPanel.showChoiceCount` defaults to `true`; set it to `false` when the host displays the selected node count in a status bar.

`InspectorPanel.renderAnswerOptions` replaces multiple-response answer option controls using the existing node render context. The default controls remain unchanged when omitted.

`InspectorPanel.renderTypeField` overrides the Type field using node context; omitted by default to preserve generic editor presets.

`InspectorPanel.renderChoiceMatch` replaces per-route answer matching controls using the existing choice render context. Default controls are preserved when omitted.

Prompt nodes use the shared outlined question-bubble icon beside their key, with a Prompt tooltip and accessible label.

`NodesPanel.nestedChoices` displays expandable node keys with selectable child choices via `focusChoiceId`, `onChoiceSelect`, and `onAddChoice`. `InspectorPanel.selectionInspector` displays node properties or only the selected choice. Both default to the existing layout.

Align graph-outline chevrons, duplicate/add/delete actions and child-choice icons with the slide editor. Duplication remains an optional host action.

`NodesPanel.onReorderChoice(nodeId, choiceId, index)` enables choice grippers within each nested node. Drag/drop and Up/Down keys preserve choice identity; node rows remain stationary.

`InspectorPanel.hideResponseFields` omits input settings for host-owned display-only nodes.


`InspectorPanel.renderChoiceKey` and `renderChoiceLabel` replace individual fields using the choice render context.

## Unreleased

- Move choice move/delete actions into the nested node outline and omit duplicate actions from the selected choice inspector.

- Local: wrap canvas edge labels using authored label width and reserve label space during automatic layout.

- Align selected-row node/choice actions with shared editor spacing and native button interaction.

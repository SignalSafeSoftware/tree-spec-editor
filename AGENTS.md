# Development rules

## Scope

`@signalsafe/tree-spec-editor` is the UI-kit agnostic editor shell: inspector, nodes, issues, appearance and toolbar panels, plus modals. It composes `tree-spec-editor-react` and `tree-spec-editor-core`. Styling is supplied by `@signalsafe/tree-spec-editor-theme-bootstrap` or the host through the semantic `graph-editor-*` class names in `src/ui/editorClasses.ts`.

- No react-bootstrap or Bootstrap runtime dependency (`tests/package-dependencies.test.ts` and `tests/import-without-react-bootstrap.test.ts` enforce it).
- Add host behavior as an optional prop or render slot with a default that preserves current output. Pair every new class name with theme CSS and a test. Follow `.codex/skills/editor-extension-points/SKILL.md` and `.codex/skills/react-solid-principles/SKILL.md`.
- Hosts must not need CSS `:has()` or ordering hacks to reshape package markup; add the capability here instead (for example `collapsibleChoices`).
- Keep the `@signalsafe/*` dependency ranges on the current minors.

## Quality gates

Run `npm run lint`, `npm run typecheck`, `npm run test:coverage`, `npm run build`, `npm run smoke:package` and `npm run audit:dependencies`. On Node 24, also run `npm run showcase:build` and `npm run showcase:test`. The coverage command includes native configuration contracts and per-file runtime/tooling/gallery checks. The existing Node 22 `LIBRARY_TESTS_ONLY=1` cohort verifies library/tooling; Node 24 owns the complete gallery cohort. `smoke:package` installs the actual packed editor and its checked-in qualified Canvas archive through normal strict npm resolution. It checks every shipped declaration and real public canvas/panel/hook JSX with `exactOptionalPropertyTypes: true` and `skipLibCheck: false`; actual renderer/provider behavior stays covered by runtime/browser checks; the isolated React 18 CI cohort repeats this check. Runtime peer ranges remain registry-portable; unpublished candidate archives do not establish a registry release.

## Releases

Follow `.codex/skills/ecosystem-release/SKILL.md`. Document new props in `README.md` and `CHANGELOG.md`. Never tag, publish or push without explicit user approval.

<!-- shared-sonar-policy:start -->

## Required Sonar and dependency verification

Before completing package code, configuration or dependency changes, read and
follow the
[shared Sonar code and dependency audit](.codex/skills/sonar-code-audit/SKILL.md).
This is a required completion and merge check, even when CI and the quality
gate pass.

Use fresh evidence for the final revision and inspect code issues, security
hotspots and the separate dependency-risk inventory, including new advisories
against unchanged dependencies. Cover owned languages/manifests and
direct/transitive production/development dependencies. Reconcile repository and
provider inventories. Require zero unresolved actionable findings/risks and 100%
overall/new coverage for eligible owned authored executable code, including
scripts/examples and nested languages. Enforce raw uncovered counts and complete
inventories in CI; a runtime-only report or rounded badge is insufficient. Fix
all in-scope findings or record an evidence-backed, properly reviewed false-positive
or safe disposition; Accepted genuine risk remains incomplete. Explicitly report remaining
risks and unavailable verification. Preserve stronger existing gates and run the
owning package's required checks. A skill instruction or passing gate does not
establish that the actual findings were reviewed.

Enforce the shared OIDC publication policy in required CI and every eligible
publication path. Reject token fallbacks and unexpected/wildcard/obsolete trusted
publishers. Publishing requires a complete reviewed registry inventory no older
than seven days; recorded evidence is not a live registry query. Keep archived
and RuleAtlas repositories excluded and preserve stronger package requirements.
<!-- shared-sonar-policy:end -->

## Generated code

When preparing a commit, reviewing generated files or changing generation or artifact tracking, follow [Generated code hygiene](.codex/skills/generated-code-hygiene/SKILL.md).

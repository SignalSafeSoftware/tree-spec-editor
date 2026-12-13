# Dependency security

Maintainer: SignalSafeSoftware repository owners. Review this baseline monthly and
when workflows, package managers, default branches or publishing methods change.

## Protection baseline

- Dependabot alerts, dependency graph and automatic security updates are enabled.
- `.github/dependabot.yml` schedules version updates for the repository's owned
  manifests and workflows. Keep documented compatibility ignores; a major upgrade
  requires its normal coordinated migration.
- Every pull request runs `Dependency review`: GitHub dependency review (new high/critical vulnerabilities in runtime, development and unknown scopes).
- The default branch (`main`) uses the `Dependency protection`
  repository ruleset: pull requests, resolved conversations and required checks;
  deletion and force pushes are blocked. No routine bypass is configured.
- Independent review is required where the project's contribution instructions
  require it. The ruleset does not require an unavailable second maintainer's
  approval in this single-maintainer organization.

## Required check contexts

- `Checks (Node 22)`
- `Checks (Node 24)`
- `Dependency review`
- `Smoke package (Node 22)`
- `Smoke package (Node 24)`
- `SonarCloud scan`
- `Tests (Node 22)`
- `Tests (Node 24)`

These names match GitHub Actions check contexts. After a workflow/job rename,
update the ruleset in repository Settings → Rules before relying on the new name.
Keep required workflows eligible for every pull request to the protected branch;
workflow-level path filters can otherwise leave required checks pending forever.

## Handling dependency updates

Inspect the release notes and dependency diff. Merge only after the required and
applicable checks pass. Major versions, peer/runtime changes and documented
compatibility exceptions require review and relevant integration verification;
no blanket Dependabot auto-merge is configured. Vulnerability alerts can exist
before a patch is available; enabling protection does not resolve that backlog.
Do not dismiss an alert merely to obtain a passing check.

## npm publishing

Publishing uses the configured GitHub Actions trusted publisher and short-lived
OIDC credentials. A successful tagged OIDC publication was verified during the
November 2026 migration. npm publishing jobs do not read `NPM_TOKEN` or
`NODE_AUTH_TOKEN` secrets. Keep registry-install credentials separate from
publishing and never restore a permanent publish token as a fallback.

## Complete dependency and analysis coverage

The existing required `Checks (Node 22)` and `Checks (Node 24)` jobs use npm
11.21.2 and `npm run audit:dependencies`. Both the root and independent showcase
lockfiles are audited at informational severity and above, including development,
peer and optional dependencies and foreign-platform packages retained by the
locks. Registry/process failures and nonzero audit results fail those checks.
The Sonar job also requires successful checks and tests before analysis; its
existing fork guard, quality-gate wait and publication guards remain in force.
Dependabot monitors both owned npm projects.

The showcase's existing JSONEditor 9.10.0 browser assets remain unchanged. Its
exact version is now represented in the showcase development manifest and lock.
The build guard compares all three vendored assets with that audited installed
version. This verifies artifact identity; current transitive resolution alone
does not prove the versions embedded when an upstream bundle was built. The
bundle explicitly identifies Ace 1.15.2, Selectr 2.4.13, vanilla-picker 2.12.1 and
URI.js 4.4.1. Supplemental advisory inventory covers those exact versions.
The URI.js 4.4.1 schema/URI findings have an independent contextual review: the actual
Content Editor JsonTextEditor adapter supplies no `schema` or `schemaRefs` option
and exposes neither through its props; editable document text reaches `setText`.
This does not establish safety for another adapter that accepts schemas.

Sonar analyzes reusable source, handwritten showcase code, its Vite configuration,
the production build guard and workflows. Test support, Vitest/Playwright test
configuration and packed-consumer harnesses are tests. The upstream generated
JSONEditor vendor assets are excluded from first-party code analysis and is
inventoried separately above; handwritten showcase code is not excluded.
Real lcov includes the showcase entry, application, theme lifecycle, Vite config
and build guard. The original per-file 100% statements, branches, functions and
lines requirements remain enforced for `src/**`; uncovered showcase paths are
reported honestly. The Node 24 suite installs the isolated gallery and runs its
unit tests. Node 22 runs library and build-guard tests without loading the Node
24 gallery dependency cohort (`LIBRARY_TESTS_ONLY=1`). For full local Node 24
verification, install both projects with scripts disabled before coverage tests.

## Contextual and pending December 2026 findings

Picomatch 4.0.7 is present in Vite/Vitest tooling and the gallery's
Content Editor -> Puck CLI production dependency chain. The active
[CVE-2026-138148](https://github.com/advisories/GHSA-xf29-59h2-f9gj) concerns glob
exclusions used as resource-access controls; no fixed release is identified.
Installed Vite 8.3.8 really uses Picomatch `fsDenyGlob` in
`isFileLoadingAllowed`, so development scope alone is not a safety rationale.
This repository has no configured Vite development-server command. Its only
configured application server is `vite preview --host 127.0.0.1`, serving the
trusted built `dist` directory through Vite's static preview middleware, without
calling that development file-loading guard. Build, test discovery, theme asset
and coverage globs are checked-in patterns over repository/installed inputs;
application edits remain React state and do not create filesystem/glob/archive
entries. The actual gallery browser module graph contains neither Picomatch nor the
Puck CLI; no gallery command invokes that CLI. The reusable package's installed
production graph contains neither Vite nor Picomatch. These specific configured paths support a scoped Safe
recommendation; provider disposition and independent review remain separate.
The withdrawn [CVE-2026-112366](https://github.com/advisories/GHSA-fc5q-39xc-vjpf)
is a separate record and does not settle the active issue.

The normal showcase adopts the verified Content Editor 0.1.19 registry release
and MDXEditor 4.6.3 for the maintainer's live-editor HTML sanitation fix. The
reachable path is App -> ScenarioGraphDraftEditor -> ScenarioGraphEditorSurface/
NodePromptFields/ScenarioChoiceFeedback -> MarkdownEditor -> MDXEditor.
Learning React 0.4.3 declares Content Editor 0.1.18 exactly, so the private
showcase uses npm's root override reference to its own exact Content Editor
0.1.19 dependency. This keeps the actual live-editor graph on the supported fix
without changing Learning React's published manifest or the reusable package's
runtime dependencies. Strict peer/type checks and real gallery interactions
verify this consumer patch adoption. No resolved Content Editor 0.1.18 or MDXEditor
4.5.0 package remains in its lock or installed graph. The registry archive matches the approved
producer SHA256 b340f2d4aa06515a68f6c2a9d73aa1ab4835e1cae32c8599f12a49ffaf989a17.
The prior disposable archive fixture remains historical qualification evidence.
The reusable TreeSpec editor runtime dependency graph still has no Content
Editor or MDX dependency.

The supplied authenticated baseline contains zero code issues; the private
hotspot API returned HTTP 404 and remains unknown. Fresh final-revision Sonar
code, hotspot, SCA/license/malicious inventories and hosted required checks remain
completion requirements. Registry license metadata is inventory, not legal
clearance; no new license policy or provider disposition is implied here.

## Reviewed URI.js 4.4.1 context

On 2026-12-13, independent review supported and the authorized provider review
saved separate Safe decisions for these three records:

| Advisory | Affected operation | Current input boundary |
| --- | --- | --- |
| [CVE-2026-103387](https://github.com/advisories/GHSA-cw9r-3wqp-32hm) | URI.parse mailto header handling | Document strings are not schema IDs/references passed to URI.parse. |
| [CVE-2026-93690](https://github.com/advisories/GHSA-ffpj-9hx9-929p) | URI normalization/resolution and removeDotSegments | No document-controlled schema/base/reference URI reaches that path. |
| [CVE-2026-93751](https://github.com/advisories/GHSA-7g43-p94j-qr58) | Invalid percent-decoding and downstream interpretation | No document URI is decoded or consumed as a path, header or authorization value. |

The actual JSONEditor 9.10.0 assets embed URI.js 4.4.1 through the bundled Ajv
schema resolver. Independent review compared all three unchanged vendor assets
and all 306 installed Content 0.1.19 members with the approved registry archive.
The actual adapter supplies no schema/schemaRefs/Ajv option, preserves document
data through setText and does not compile a schema validator. A disposable
browser exercised the unchanged minified vendor with ordinary URI and schema-key
data in readonly and editable no-schema modes: schema, schemaRefs and validator
remained null, data stayed intact and no reference URL request occurred.

This does not claim URI.js is absent, patched or generally safe, and it does not
rely on development scope or the current route being readonly. Re-review schema
props, option spreading, schema inference/setSchema, new callers, URI decoding
into paths/headers/security authority, vendor/adapter changes or a compatible
fixed release. The separate Picomatch decisions and full upstream bundle SBOM
limitation remain distinct. Final default-branch checks and inventories are still
required after merge.

## Independent diff and flat consumer review

A separate read-only reviewer checked the two remaining default-branch records
on merged source 980200d1a2052baa9bfebffc36a3e21ad60fd0ae on 2026-12-13.
For diff 5.2.2 / CVE-2026-147505, affected applyPatches patch application is not
invoked: actual gallery behavior compares text, and the built gallery contains
neither applyPatches nor loadFile code markers. For flat 5.0.2 / CVE-2026-119051,
the actual gallery graph and public runtime import closure contain neither flat
nor Puck. The exact Content 0.1.19 boundary additionally rejects ambiguous dotted
and nested numeric keys and sparse arrays before Puck mount and controlled
updates; unrestricted document path maps do not reach unflatten.

The review traversed the public root and 105 owned/SignalSafe modules without
unresolved internal imports, and compared all 306 installed Content files with
the approved published archive. It supports separate, narrowly scoped Safe
decisions for these current consumers, not upstream patch claims or generic
development exemptions. Re-review patch application, unguarded Puck callers, new
import/serving paths, untrusted file/archive/glob input or compatible fixed
releases. The separate URI/Picomatch decisions and vendor SBOM limits remain
distinct. This security document is outside the normal artifact allowlist.

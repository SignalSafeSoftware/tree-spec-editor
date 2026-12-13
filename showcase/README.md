# TreeSpec graph editor Pages

The gallery hosts the published `learning-react` scenario graph composition as a development-only consumer. It uses the same content chrome, TreeSpec canvas/panels, rich text, key editing, outcome colors and current-draft preview as the reviewed scenario editor; it does not copy that editor or add learning dependencies to the runtime package. Publish foundational packages and learning-react first, then install the published gallery dependency and deploy this Page.

The private showcase is an independent npm project requiring Node 24. The runtime library keeps its existing Node 22/24 matrix and has no learning package dependency. From the repository root, run `npm ci --prefix showcase`, `npm --prefix showcase run build`, and `npm --prefix showcase test`. Both lockfiles use published registry packages.

Root Node 24 coverage also exercises this host. Install its locked dependencies
with `npm ci --prefix showcase --ignore-scripts --engine-strict` before running
root coverage. Node 22 CI runs library/build-guard tests separately from this
Node 24 demonstration cohort. The JSONEditor build guard checks the unchanged
vendored files against the exact dependency recorded in this project's lock.

Content Editor 0.1.18 / MDXEditor 4.5.0 remains pending adoption of the approved
Content Editor 0.1.19 registry release for the live-editor sanitation fix.
Disposable archive-fixture qualification does not change this registry lock.

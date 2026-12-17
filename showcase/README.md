# TreeSpec graph editor Pages

The gallery hosts the shared `learning-react` scenario graph composition as a development-only consumer. It uses the same content chrome, TreeSpec canvas/panels, rich text, key editing, outcome colors and current-draft preview as the reviewed scenario editor; it does not copy that editor or add learning dependencies to the runtime package. Publish foundational packages and learning-react first, then install the published gallery dependency and deploy this Page.

The private showcase is an independent npm project requiring Node 24. The runtime library keeps its existing Node 22/24 matrix and has no learning package dependency. From the repository root, run `npm ci --prefix showcase`, `npm --prefix showcase run build`, and `npm --prefix showcase test`. The final gallery lock must be generated from published registry packages after the target Learning React release is available.

Root Node 24 coverage also exercises this host. Install its locked dependencies
with `npm ci --prefix showcase --ignore-scripts --engine-strict` before running
root coverage. Node 22 CI runs library/build-guard tests separately from this
Node 24 demonstration cohort. The JSONEditor build guard checks the unchanged
vendored files against the exact dependency recorded in this project's lock.

The gallery cohort is published Learning React 0.6.1, TreeSpec Editor 0.6.0,
Canvas 0.4.1 and Content Editor 0.1.21. The gallery lock is generated through
normal npm registry resolution. [Artifact provenance](artifact-provenance.json)
records the verified served archives and publication identities; it does not
claim this gallery revision has completed its own build, browser or deployment checks.
The failed unpublished Learning React 0.6.0 tag remains immutable and is not a
gallery dependency. Historical candidate archives remain separate evidence and
do not supply the deployed gallery. The root
Content Editor override references this host's declared dependency, keeping one
compatible editor runtime throughout the gallery.

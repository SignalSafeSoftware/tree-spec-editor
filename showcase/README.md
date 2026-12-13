# TreeSpec graph editor Pages

The gallery hosts the published `learning-react` scenario graph composition as a development-only consumer. It uses the same content chrome, TreeSpec canvas/panels, rich text, key editing, outcome colors and current-draft preview as the reviewed scenario editor; it does not copy that editor or add learning dependencies to the runtime package. Publish foundational packages and learning-react first, then install the published gallery dependency and deploy this Page.

The private showcase is an independent npm project requiring Node 24. The runtime library keeps its existing Node 22/24 matrix and has no learning package dependency. From the repository root, run `npm ci --prefix showcase`, `npm --prefix showcase run build`, and `npm --prefix showcase test`. Both lockfiles use published registry packages.

Root Node 24 coverage also exercises this host. Install its locked dependencies
with `npm ci --prefix showcase --ignore-scripts --engine-strict` before running
root coverage. Node 22 CI runs library/build-guard tests separately from this
Node 24 demonstration cohort. The JSONEditor build guard checks the unchanged
vendored files against the exact dependency recorded in this project's lock.

The gallery locks the verified Content Editor 0.1.19 registry release and
MDXEditor 4.6.3 for the live-editor sanitation fix. Learning React 0.4.3 declares
Content Editor 0.1.18 exactly, so npm's root override reference makes this private
host's exact Content Editor dependency authoritative for the whole gallery.
Strict peer/type checks and real browser interactions verify that compatible
consumer patch. The earlier disposable archive fixture is preserved separately;
normal installation now uses the approved registry archive.

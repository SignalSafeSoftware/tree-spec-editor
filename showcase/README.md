# TreeSpec graph editor Pages

The gallery hosts the published `learning-react` scenario graph composition as a development-only consumer. It uses the same content chrome, TreeSpec canvas/panels, rich text, key editing, outcome colors and current-draft preview as the reviewed scenario editor; it does not copy that editor or add learning dependencies to the runtime package. Publish foundational packages and learning-react first, then install the published gallery dependency and deploy this Page.

The private showcase is an independent npm project requiring Node 24. The runtime library keeps its existing Node 22/24 matrix and has no learning package dependency. From the repository root, run `npm ci --prefix showcase`, `npm --prefix showcase run build`, and `npm --prefix showcase test`. Both lockfiles use published registry packages.

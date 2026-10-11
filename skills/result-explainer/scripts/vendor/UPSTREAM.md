# Bundled renderer

- Repository: https://github.com/QingYunA/answer-me-with-html
- Version: 0.5.0
- Commit: `533c39fd47d814a6bee3d9c1df388345f4e4c858`
- Imported file: `skills/answer-me-with-html/scripts/am.mjs` (unmodified)
- SHA-256: `8a52581ca87beeffa19fd5bdb1d8da3cee75ae9ef41e7d7277471c305fd4fa92`
- License: MIT, complete upstream notice in `LICENSE`.
- Reviewed: 2026-10-10.

The compiler bundles these runtime dependencies:

| Package | Version | License notice |
| --- | --- | --- |
| @dagrejs/dagre | 3.1.1 | LICENSE.dagre |
| @dagrejs/graphlib | 4.0.5 | LICENSE.graphlib |
| marked | 18.0.14 | LICENSE.marked |

The full notices, including Marked's incorporated Markdown notices, are retained.
Node.js 20 or newer is required. No npm install is needed to use this bundle.
The separate wrapper selects render only; it does not invoke installation, cleanup,
update or video commands. For a future renderer update, repeat behavior and visual
checks against the pinned candidate before replacing the maintained bundle.

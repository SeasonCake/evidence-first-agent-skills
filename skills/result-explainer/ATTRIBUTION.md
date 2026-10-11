# Attribution

Project origin: SeasonCake's task explanation and self-review workflow, developed
through iterative engineering, game and media work. It is independent of the
original four BidKing review skills.

The overview-to-detail idea was initially inspired by [Karpathy's public discussion](https://x.com/karpathy/status/2105819303471976479).
This is inspiration, not a claim of affiliation or copied wording.

The bundled HTML compiler is [QingYunA/answer-me-with-html](https://github.com/QingYunA/answer-me-with-html),
version 0.5.0 at commit `533c39fd47d814a6bee3d9c1df388345f4e4c858` (MIT).
The byte-identical compiler and license are in `scripts/vendor/`; its bundled
runtime dependency notices are retained alongside them. See
[vendor provenance](scripts/vendor/UPSTREAM.md) for exact identities.

The local skill instructions, incremental workbench, artifact reading views,
progressive navigation and editorial palette are SeasonCake adaptations. The
compiler's broad invocation policy, always-on mode, controlled-writing rules and
video workflow are not part of this skill. The wrapper renders locally, keeps
source drafts, disables update checks and leaves opening to the caller.

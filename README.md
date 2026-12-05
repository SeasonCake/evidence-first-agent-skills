# Evidence-first agent skills

Turn engineering claims, consequential choices, browser edits and complex results into clear next actions with eight focused Codex skills.
Survey an architecture, verify a behavior, review a CLI contract, or test whether a
fresh agent can run and recover a project. The original review workflows grew from building BidKing
and its mathematical companion, [`bidking-inference`](https://github.com/SeasonCake/bidking-inference),
and include synthetic examples you can run and adapt.

| Skill | Purpose | Invocation |
| --- | --- | --- |
| `result-explainer` | Turn complex results into local HTML: start with an overview, then explore topics and evidence. | Explicit or context-matched |
| `browser-workflow` | Complete multi-step browser edits with persisted readback and recover without duplicate submissions. | Explicit or context-matched |
| `grok-bridge` | Use an installed runtime for persistent Grok tasks, canonical context and finite completion return. | Explicit or context-matched |
| `intent-checkpoint` | Resolve consequential scope choices with a short native question form, without approval loops. | Explicit or context-matched |
| `architecture-survey` | Identify evidence-backed structural improvements and their affected consumers. | Explicit |
| `verify-claim` | Verify one falsifiable behavior with matched baseline/treatment evidence. | Explicit |
| `cli-contract-review` | Review non-interactive, fail-fast, idempotent CLI and receipt contracts. | Explicit |
| `agent-compatibility` | Test whether a fresh agent can orient, run, verify, and recover from tracked repository truth. | Explicit |

Every skill can be invoked by name. `result-explainer`, `browser-workflow`, `intent-checkpoint` and `grok-bridge` allow
automatic matching; the original four review skills remain explicit-only.

## Overview first, detail when needed

`result-explainer` turns a Markdown draft into a local reading page. Start with the
outcome and its important conditions; readers choose a topic and unfold its reasoning,
diagrams and evidence. Comments and marked passages can be copied back into the chat.

![A synthetic overview with four topics](docs/images/result-explainer-overview.jpg)

The incremental workbench updates one stable block at a time during a task. A relation
sketch can expose a missing condition or contradiction before delivery. Rendering is
optional: a short answer or existing artifact remains appropriate for simple work.

```text
Use $result-explainer to explain the result as an overview with topics I can explore.
Keep important qualifications visible and link the supporting evidence.
```

```powershell
node skills/result-explainer/scripts/render.mjs result.md result.html --explore --editorial
```

Requires Node.js 20 or newer; the renderer is bundled, with no npm install. See the
[skill](skills/result-explainer/SKILL.md), [runnable draft](skills/result-explainer/references/synthetic-example.md)
and [validation scope](docs/RESULT_EXPLAINER_2026-10-10.md).

## Complete integrations

[Grok ↔ Codex](integrations/grok-codex-bridge/README.md) includes maintained Python runtime,
explicit setup/recovery, source compatibility patches and synthetic tests. Its companion
Skill teaches usage; copying that Skill alone does not install the runtime or a provider.
Native GPT routing stays separate, and exact host limitations remain documented.

The [September 15 reliability review](docs/GROK_RELIABILITY_REVIEW_2026-09-15.md) covers
original-result return, parent/worker context, read-only versus Full access controls,
and a reproduced manual-compact repair with its actual recovery evidence.

The optional [native model-picker route](integrations/grok-codex-bridge/MODEL_PICKER.md)
pairs Grok selections with their provider, including idle GPT/Grok switches. It includes
the stdio router and Windows bootstrap source; the original Codex backend still handles
authentication, tools and task history.

[Watch the 68-second English demo](https://x.com/zheng_qili666/status/2099349396895019095) ·
[Chinese version on Bilibili](https://www.bilibili.com/video/BV1rRYk63ER5/)

The demo also shows BidKing estimates and public-data filtering. Its native Imagine
image wrapper is a separate local component, not installed by this package. Follow the
[demo-to-source guide](https://github.com/SeasonCake/bidking-inference/blob/main/docs/DEMO_GUIDE.md)
for the public examples and component boundaries.

The six non-Grok workflows preceding `result-explainer` remain instruction/verification skills.
`result-explainer` includes a local renderer. Service integrations live under
`integrations/` so executable setup and runtime dependencies are not mislabeled as a simple Skill.

## Verify

```powershell
python scripts/verify.py
node --test tests/browser-transaction.test.js
node --test tests/result-explainer/*.test.cjs
```

## Install and invoke

See `INSTALL.md` for a copy-only installation into a personal Codex skills directory.
For the Grok runtime, also follow its [separate setup](integrations/grok-codex-bridge/SETUP.md).
The original four review skills remain explicit-only, for example:

```text
Use $verify-claim to verify that this CLI behaves identically after a clean install.
```

Each skill links one synthetic known-good/known-fail example. The machine-readable case
matrix is `examples/synthetic_cases.json`.

## Short questions, clear decisions

`intent-checkpoint` helps an agent notice when the next action needs your choice: a scope
expansion, an owner handoff, or an optional protection proposal. It also teaches when
**not** to ask: clear, reversible work should continue.

```text
Use $intent-checkpoint to separate this release fix from the optional signing proposal.
Ask me only about decisions that would change the selected scope.
```

The skill prefers a native question form when the host permits one, including Codex's
`request_user_input_async` when available, and uses a short text question otherwise.
See [the workflow](skills/intent-checkpoint/SKILL.md) and
[twelve synthetic cases](skills/intent-checkpoint/references/synthetic-example.md), including
delayed answers, forwarded scope statements, and local completion within an unfinished goal.
It is an instruction-only skill, not a new form service.

## Browser edits that finish with saved evidence

```text
Use $browser-workflow to update these three descriptions in my selected browser.
Keep prices unchanged and verify the saved results before moving on.
```

The workflow covers draft verification, uncertain save outcomes, stale pages and compact
evidence. It preserves the chosen browser and current provider permissions; CLI use is
conditional, not a forced replacement. See the [workflow](skills/browser-workflow/SKILL.md),
[nine synthetic cases](skills/browser-workflow/references/synthetic-example.md), and the
[optional AGENTS routing example](INSTALL.md#optional-standing-route).

Skill discovery, a scenario review and real browser execution are different checks.
This skill does not promise a native focus fix or universal speed improvement.

The [input-readback and recording recovery review](docs/BROWSER_RECORDING_REVIEW_2026-09-15.md)
includes an isolated browser fixture, unavailable-value handling, and optional synthetic
FFmpeg checks. It explains why a blank extraction or a playable file can be misleading.

## Hotfix1 engineering case study

Learn how incomplete exports, unsupported queries, and maturity receipts can lead to
overstated conclusions: [English](docs/HOTFIX1_CLAIM_REVIEW.md) ·
[简体中文](docs/HOTFIX1_CLAIM_REVIEW.zh-CN.md).
Eight executable receipt cases show how to turn an ambiguous observation into a precise,
testable conclusion. Pair them with the companion toolkit's versioned-evidence example.

```powershell
python examples/claim_receipts.py
python -m unittest discover -s tests -p test_claim_receipts.py -v
```

## Project maintenance

Share useful progress while a release is unfinished with the
[interim-maintenance guide](docs/INTERIM_MAINTENANCE.md): a bounded review, a dated
status packet, synthetic examples of evolving evidence, and explicit publishing boundaries.

See `CONTRIBUTING.md`, `MAINTAINING.md`, `SUPPORT.md`, `SECURITY.md`, and `CHANGELOG.md`.
Issue and pull-request templates help you provide a small reproducible example.

Upstream inspirations and adaptations are documented in `UPSTREAM.md` and in each skill's
`ATTRIBUTION.md`.

Copyright (c) 2026 SeasonCake. Released under the MIT License. Contributions use the
Developer Certificate of Origin 1.1 (`git commit -s`); no CLA is required.

For cross-model peer review, async handoffs, and rule-governance skills, see the companion repository [\multi-model-collab-skills\](https://github.com/SeasonCake/multi-model-collab-skills).

See [project origin](PROJECT_ORIGIN.md) for the relationship and scope. If a workflow
helps your project, a Star, reproducible Issue, or improvement PR is welcome.

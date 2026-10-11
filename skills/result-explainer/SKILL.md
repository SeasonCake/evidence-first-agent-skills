---
name: result-explainer
description: Maintain compact relationship notes when they help review evolving work, dependencies, states or conditions. Render a focused local HTML explanation when it also helps the reader; use short text or existing artifacts when sufficient.
---

# Result explainer

Use presentation to improve understanding of the actual work. At the start, identify
what the reader needs to understand or decide; load concrete formatting when that need
and the content are clear. A small relation sketch can also help during design or diagnosis
when it reveals dependencies, state changes or missing evidence. Feed useful findings back
into the work; presentation serves product quality.

Use the sketch as a task-focused self-review: compare its relationships and conditions with
the actual artifact, resolve substantive mismatches and continue the work. A useful working
note can stay internal to the task; build a reading page when it also helps the reader.

Choose short text, an existing artifact, a compact diagram or a focused page by the
relationship that needs explaining. Preserve necessary reasoning, conditions, units and
unknowns. Use actual demonstrations where available and distinguish explanatory diagrams
from tested behavior. Keep deeper evidence reachable rather than repeating it in every view.
For several artifacts or versions, link the relevant views from a small index. Interactive
analysis or bespoke visuals can use the appropriate available tool.

## Keep useful blocks during work

When modular notes help the ongoing task, read [workbench.md](references/workbench.md).
The tool merges changed blocks by stable ID and can read one block without returning the
whole draft. Maintain current useful relationships, findings and open questions as the work
evolves. Rendering is available during the task; updating blocks does not require a page.

## Build a focused page

Write the content as Markdown. The bundled compiler supplies layout and diagram geometry.
Read [format.md](references/format.md) when its syntax or the existing reading route is needed.

```powershell
node "<this-skill-directory>/scripts/render.mjs" "<content.md>" "<page.html>"
```

When readers need an overview before choosing where to go deeper, add `--explore`:
the introduction holds the outcome and important conditions, `##` sections become topics,
and `###` / `####` headings become nested details. Use a short first paragraph for each
topic's overview. Select the hierarchy by the material; keep qualifications visible where
they affect a decision. Read [reading-style.md](references/reading-style.md) for navigation,
feedback and optional `--editorial` styling. A [synthetic example](references/synthetic-example.md)
shows the expected behavior and a failure case.

The renderer keeps the draft, writes the selected HTML and leaves opening to the caller.
It runs locally with Node.js 20 or newer, without an installation step or update lookup.
Inspect the actual page for meaningful labels, accurate values, readable relationships,
working navigation and fit at the intended width.
Fix the affected draft or rendering; correct underlying work when that check reveals a
substantive issue. Deliver the useful result and page link with any material limitation.

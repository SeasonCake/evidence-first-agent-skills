# Result explainer: reading and verification

The skill now supports an overview, selected topics and nested evidence, while retaining
linear pages and incremental relationship notes. The renderer is answer-me-with-html 0.5.0;
the workflow, stable block identity and navigation are local adaptations.

## Use

Start with the [synthetic draft](../skills/result-explainer/references/synthetic-example.md).
Node.js 20 or newer is required; no npm installation is needed.

```powershell
node skills/result-explainer/scripts/render.mjs result.md result.html --explore --editorial
node skills/result-explainer/scripts/workbench.mjs render notes.json result.html --explore --sources .
```

The first command selects progressive reading and the optional paper palette. The second
renders existing stable blocks and makes supported relative source links readable as HTML.
See the [workbench format](../skills/result-explainer/references/workbench.md) for block updates.
Updating a block does not render a page, and reading one block does not return the whole draft.

## Verified scope

On Windows with Node.js 23.11.0, executable controls cover exact values, zero/unknown,
malformed diagrams, atomic failure, source aliases, revision conflicts, local reading
views, all workbench presentation modes and compiler warning return. The source includes
Linux/Windows CI coverage; a local pass is not a claim that a remote CI run has completed.

Actual Chromium interaction checked overview/topic/detail navigation, browser Back,
deep fragment reload, Read all, relative source-view return, keyboard expansion, light/dark
display and a 390-pixel viewport. With JavaScript disabled, the full content remained
readable. The print output contained all synthetic sections and numeric evidence.

The feedback check entered a comment on the second block, inserted a new middle block,
regenerated the same page and reloaded. The original comment remained on its block in
plain, skinned, editorial and progressive modes. The new block remained empty. Marked
passages and unanswered suggested choices were also checked in the progressive example.

Independent review found that the first candidate only stabilized identities in progressive
mode. The implementation was revised to bind identities before the browser runtime in
every workbench mode. Ambiguous multi-topic blocks now fail without replacing the old page.

![A topic unfolded to its relationship diagram](images/result-explainer-topic.jpg)

## Performance and limits

Five interleaved runs of the same workbench with `--skin` measured a median of 3,914 ms
for the earlier wrapper and 3,021 ms for this candidate on the test machine. This is
child-process wall time, not model latency, token use, account quota or a universal speedup.
The newer compiler includes more functionality and generated a larger page in this fixture.

The skill is intended to help inspection and comprehension. These checks do not establish
a general increase in model reasoning quality. Important qualifications stay visible where
they affect a decision; the real artifact still determines correctness. Comments belong to
the current browser and page path; unrelated tasks should use different output paths.

## Other skill maintenance

The existing review skills now select evidence fields and read bounds by the actual claim.
Intent guidance preserves clear selected work and meaningful user decisions. Browser
guidance adds conditional session/capability and interaction references. Grok guidance
clarifies role-specific reads without exporting private media adapters. Invocation policies
and the public Grok runtime remain unchanged.

These instruction changes received bounded scenario review, including no-trigger and
failure cases. That is distinct from real host execution or proof of automatic matching.

# Reading hierarchy and optional style

## Overview, topics and evidence

Use `template: doc` with `--explore` when choosing a topic is more useful than reading
the whole page in sequence. Start with the outcome and conditions that affect it.
Each `##` heading becomes a topic; its first paragraph also appears in the overview.
`###` and deeper headings become nested disclosures. Keep deeper evidence where it
explains the relevant claim. Section counts and depth follow the content.

```powershell
node "<this-skill-directory>/scripts/render.mjs" "<content.md>" "<page.html>" --explore --editorial
```

`--editorial` selects a cream-paper palette, dark text, lime emphasis and a restrained
orange accent; the page still has theme and light/dark controls. It is optional and
does not impose a writing style. `--explore` also works with the normal themes.

Topic links, Back to overview, Read all, browser history and copied fragment URLs are
available. The original document stays readable with JavaScript disabled; printing
expands the content. Use the workbench for stable block anchors (`#block-ID`) across
insertions. Plain Markdown uses the compiler's section letters, which change on reorder.
Each workbench block supplies one topic; use `###` or deeper headings inside its Markdown.
Stable feedback identity applies to linear, skinned and progressive workbench pages.

Comments and marked passages can be collected with Reply and copied into the chat.
They are kept in the current browser's local storage for that page path. Reusing the
same path for a different task can retain old feedback, so give unrelated tasks their
own page. A selected suggestion that the reader has not answered is still unanswered.
Interpret returned feedback in the current task and the author's actual decisions.

Check a topic, nested detail, return path, evidence link and intended screen width on
the rendered page. A navigable explanation helps inspect the work; it does not replace
content review or evidence from the real artifact.

## Existing custom reading controls

Use this for a `template: doc` page when its hierarchy or progressive reading helps the
material. The skin adds spacing, typography and optional local controls without changing
the content draft. Compile first, then select a separate styled output:

```powershell
node "<this-skill-directory>/scripts/readout-skin/apply-skin.cjs" "<page.raw.html>" "<page.html>"
```

Alternatively pass `--skin` to the renderer in one call. It can be used without the
automatic `--explore` hierarchy when custom steps are a better fit.

The final page includes its CSS and JS. Images remain the author's chosen files. Inspect
the actual output and its relevant width. Ordinary Markdown needs no extra markup.

For details, a draft can contain native HTML:

```html
<details class="readout-expanded"><summary>查看这项判断的依据</summary>
<div class="readout-expanded-content"><p>这里放该判断需要的深入依据。</p></div></details>
```

When following a real progression is useful, this two-stage example shows the wiring.
Choose the number, labels and content for the material. Keep panel order aligned with
buttons, each `aria-controls` with its panel ID, and the position/next controls in the group.

```html
<div data-readout-progress>
<ol class="readout-steps" style="--step-count:2">
<li><button type="button" data-pick-step aria-controls="step-input"><span class="readout-step-no">01</span><span class="readout-step-label">当前输入</span></button></li>
<li><button type="button" data-pick-step aria-controls="step-result"><span class="readout-step-no">02</span><span class="readout-step-label">形成结果</span></button></li>
</ol>
<section class="readout-step-detail" id="step-input" data-step-content><h3>从什么开始</h3><p>实际输入与这里需要解决的关系。</p></section>
<section class="readout-step-detail" id="step-result" data-step-content hidden><h3>为什么能进入这一步</h3><p>前一步形成什么，怎样支持这个结果。</p></section>
<div class="readout-step-controls"><span data-step-position>1 / 2</span><button class="readout-next" type="button" data-next-step>看下一步 →</button></div>
</div>
```

Controls help inspect related stages; important qualifications should remain visible at
the point where they affect a decision. A reference image is distinct from a tested scene.

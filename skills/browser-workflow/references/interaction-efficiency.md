# Choose the observation and action that resolve the next step

Read for browser route comparison, repeated-operation tuning, or coordinate recovery.
Use the current provider's documented API; this guide neither creates a control route
nor replaces its permissions, confirmations, or refresh rules.

## Browser route selection

For short forms, current accessibility indexes and their state diffs are often sufficient.
For repeated items or fields whose indexes change, a provider-supported role/label locator
can reduce repeated discovery. Ground names and selectors in a fresh DOM snapshot or
observed page, then reuse the bound tab and valid locators. An advertised Playwright surface
inside the selected browser is different from launching a separate browser or CDP client.
Only use capabilities actually documented and exposed by that provider.

Keep a valid browser binding when a temporary tab closes or a later turn begins; recover
the tab within that browser. Empty tab lists do not by themselves invalidate the browser.
Keep lookup work in the background unless the author wants to watch. Use the provider's
deliverable/handoff marks for tabs that must survive the turn; re-mark when its contract
requires it. Do not keep all test tabs merely to preserve a session.

On a known form, group deterministic edits and one relevant readback when the provider
allows it. Keep separate observation points at navigation, modals, uploads, changed
targets and submission. A meaningful failure needs new state before retrying; do not
replace a failing semantic action with increasingly broad pixel guesses.

Read the smallest sufficient state: the changed field or selected value for an edit,
DOM/accessibility for controls, and a screenshot for visible layout or canvas content.
Do not capture both representations or request the full document on every step. A saved
result still needs the applicable persistence check; an updated draft is not a submission.

## Coordinates and layout changes

Use screenshots only from the current target and observation. A new tab, delayed page
layout, side-panel resize, zoom or monitor transition can invalidate old coordinates.
When geometry is uncertain, reobserve or use a semantic locator before input. Do not
guess a constant right/down correction or multiply coordinates by devicePixelRatio.

For pixel input, prefer the provider's current viewport screenshot and mapping. A full-page
stitch, cropped image, exported render or compressed review preview may use another origin
or scale; it is not an input map unless that provider explicitly supports the conversion.
Observe the resulting target state after clicking. A visible pointer animation alone does
not establish which element received the event, and a correct event does not prove an
overlay marker was drawn correctly.

If a click misses, retain the target, screenshot/viewport identity and actual result;
reobserve before one bounded recovery under provider rules. Do not change Windows scaling,
browser security settings or access permissions merely to test a coordinate hypothesis.
An isolated passing page does not establish that mixed-DPI or application-embedded layouts
are fixed.

## Native Windows is a separate route

A browser tool can expose no native apps while the separate Computer Use plugin is
available. Discover and read that plugin's current skill and runtime before concluding
native control is unavailable. This distinction does not permit replaying a denied action
through another route.

The Windows plugin may require exactly one input followed by a fresh observation even
when the browser permits a small batch. Keep its returned window and screenshot identifier
with coordinate input; never substitute a desktop origin, stale element index or a manually
constructed window object. When a requested accessibility observation supplies no usable
controls, use the supported screenshot path rather than repeatedly requesting the same
empty tree. Do not treat that one observation as proof that the app never supports
accessibility. Typing requires verified editable focus; native input can activate the
target and must not compete with the user's typing.

Check that the screenshot's visible contents belong to the selected app before input;
a returned window title alone is insufficient. If it shows an occluding or unrelated
surface, do not click it. Activate the already selected target through the supported API
and capture fresh state once. If it still disagrees, stop that input path and report the
mismatch. This is not permission to operate the unrelated app or a universal claim that
background capture is broken.

The native plugin's screenshot method may already display its image. Do not emit or save
that same payload again just to inspect it. Saved artwork review and live UI input remain
different workflows.

## Measure and close proportionately

Record the app/provider, representative operation and actual result. Separate API elapsed
time, model/tool round trips, screenshot bytes and total task duration; different actions
are not a controlled speed comparison. Do not convert smaller files or fewer observations
into measured token or quota savings.

Use task-owned temporary surfaces for a small check when appropriate. Close only those
test tabs/windows when finished; keep user drafts, sessions and working applications intact.
Do not keep permanent calibration pages, polling or services without a selected need.

# Synthetic reading example

This example tests explanation and navigation, not a measured production result.
Save the following as `result.md`, then render it with `--explore --editorial`.

````markdown
---
title: Review the result, then inspect the evidence
template: doc
theme: paper
---
The small fixture preserves the original data. Production behavior remains untested.

## What changed
Related findings now form topics that can be read separately.

### The relationship
```flow LR
Input -> Check: compare values
Check -> Output: preserve meaning
```

## Evidence and limits
These values are synthetic; zero and unknown have different meanings.

### Check the values
| Field | Original |
|---|---|
| Identifier | 9007199254740993 |
| Amount | 0.010000 CNY |
| Duration | 0 ms |
| Production verdict | unknown |

#### Why the limit matters
Passing the fixture does not establish production correctness.
````

Known good: the overview names both topics, opening Evidence reveals its summary,
and nested details retain every value and the untested-production qualification.
Back to overview and Read all retain access to the complete explanation.

Known fail: a draft uses `template: sheet` with `--explore`. The renderer reports
that progressive reading requires `doc`, leaves an existing output untouched, and
does not claim the page was produced. A sheet without `--explore` remains valid.

A trivial one-line fact needs no page. An evolving investigation can update only
the affected workbench block without rendering or rereading the whole draft.

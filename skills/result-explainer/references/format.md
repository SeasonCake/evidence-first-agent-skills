# Focused explanation format

Keep the draft with the task's result. Choose a linear document for progressive reading,
or a sheet for a few related views that benefit from being seen together.

````markdown
---
title: 为什么这次要核对认证来源
template: doc
theme: shadcn
---
导语写本轮能支持的结论。

## 连接关系
```flow LR
电脑 -> 自有中转: 已加密连接
自有中转 -> 固定出口: 当前代理连接
固定出口 -> 网站: 网站请求
```

## 比较
| 项目 | 已确认 | 待确认 |
|---|---|---|
| 当前测试 | 收到响应 | 长时间表现 |
````

Supported choices: `template: doc` or `sheet`; `theme: shadcn`, `blueprint` or `paper`;
`mode: auto`, `light` or `dark`. For a sheet, optional `cols` and a heading's `{span=2}`
let a dense view have more room. Choose by fit, not by a fixed panel count.

| Relationship | Fence | Content syntax |
|---|---|---|
| Connections or branches | `flow LR` | `A -> B: label`; `A --> C` for a dashed link |
| Messages over time | `sequence` | `Client -> Server: request`; `Server --> Client: reply` |
| Hierarchy | `tree` | Indented labels, with optional `label \| note` |
| Stages | `timeline` | `time \| title \| note` per line |
| Measured amount and bound | `limits` | `label \| 13 / 20 \| unit` |
| Comparison | ordinary table | Preserve values, zero and unknown text as given |
| Important conclusion | `callout info Title` | Short Markdown content |
| Structural changes | `flow`, `tree`, `er` | Prefix changed lines with `+ `, `- ` or `~ `; the page offers before/after views |
| Reader choice | `ask` | A question, then `* Suggested choice \| reason` and `- Alternative` |

Use only components that help this explanation. A flow edge states a relationship; it
does not prove a path ran. A meter requires an actual amount and bound. Keep causal
claims and measured results distinct. The compiler's fixed layout is a starting point;
inspect the page for long labels, CJK text and narrow widths relevant to its use.

For several artifacts or versions, use the project's existing viewer when available,
or a small relative-link index identifying each artifact's purpose and current status.
Keep one maintained source for a fact; link deeper evidence at the point it supports.

For a progressive process, explain what actually changes or passes between stages and why
the next stage follows. Parallel choices use their real comparison relationships. These
are content decisions, not a fixed number of panels or steps.

When a `doc` page benefits from the optional reading style or step/detail controls, read
[reading-style.md](reading-style.md). The default compiler page remains usable on its own.

For linked local text files that do not display in the Codex browser, the source-view
option in [workbench.md](workbench.md) keeps them readable without changing the originals.

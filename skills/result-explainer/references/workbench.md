# Incremental relationship notes

Use this when keeping several current relationships or findings helps the task. Each block
has a stable ID; an update replaces that block in place and preserves the others. Keep a
single owner for the workbench file. It is a working explanation tied to actual artifacts,
not a replacement for code, scene data or accepted project decisions.

Write an UTF-8 JSON update packet, then apply it:

```powershell
node "<this-skill-directory>/scripts/workbench.mjs" put "<task-notes.json>" "<update.json>"
```

```json
{
  "title": "当前任务的关系与待核问题",
  "expectedRevision": 0,
  "blocks": [
    {"id": "route", "title": "通行关系", "markdown": "已有连接、条件与对应产物。"},
    {"id": "questions", "title": "待核问题", "markdown": "还缺哪些证据，下一项检查能解决什么。"}
  ]
}
```

The first packet supplies the title. Later packets need only changed blocks; title and
intro are optional. A new block appends by default or uses `"after": "route"` to insert
after an existing ID. A replacement keeps its position. Duplicate IDs or unknown anchors
fail without writing partial changes. Reuse the packet file for the next update.

Read only the index or one block when continuing:

```powershell
node "<this-skill-directory>/scripts/workbench.mjs" read "<task-notes.json>"
node "<this-skill-directory>/scripts/workbench.mjs" read "<task-notes.json>" route
```

The response gives the current revision. Including it as `expectedRevision` rejects a
stale update; this is a sequential merge check, not a multi-writer locking service.

When a page is useful, render the current blocks together:

```powershell
node "<this-skill-directory>/scripts/workbench.mjs" render "<task-notes.json>" "<page.html>" --explore --editorial
```

Use the same task directory for relative artifact links. All styling and reading flags
are optional: `--explore` adds the overview and nested details, `--editorial` selects the
paper palette, and `--skin` retains the earlier custom step/detail styling. Stable block
IDs keep topic links and comments attached when another block is inserted. Use `###` or
deeper headings within blocks; an extra `##` would create a second topic and is rejected
in every workbench rendering mode. Compiler warnings remain in the returned `notices`.
Rendering
keeps the state, removes its temporary draft and leaves opening to the caller; updating a
block does not render. Diagram syntax is in [format.md](format.md) when needed.

For local text links in the Codex browser, add `--sources "<task-root>"`. It creates HTML
reading views beside the page for its referenced Markdown/JSON/source files inside that
root, preserving source bytes and a return link. The result lists converted and unavailable
references. These are browser reading views; use a chat file link or the available
`open_in_codex` file action when the actual Codex editor is needed. Use relative file links
for the browser page and regenerate views when the source changes.

Review the relationships against their source: state/return paths, quantities and units,
assumptions and observed results. Correct substantive mismatches in the actual work and
update the affected block. Preserve useful detail and unknowns as the task evolves.

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const tool = path.resolve(__dirname, '../../skills/result-explainer/scripts/workbench.mjs');
const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'result-workbench-'));
const write = (name, value, bom = false) => {
  const file = path.join(workspace, name);
  fs.writeFileSync(file, (bom ? '\uFEFF' : '') + JSON.stringify(value), 'utf8');
  return file;
};
const run = (...args) => spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8', timeout: 35000 });
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const initial = name => {
  const state = path.join(workspace, `${name}.json`);
  const packet = write(`${name}-packet.json`, { title: '逐块核对结果', blocks: [
    { id: 'path', title: '路径', markdown: '电脑 -> 中转 -> 出口。' },
    { id: 'evidence', title: '证据', markdown: '耗时 0 ms；状态 unknown；币种 CNY；HTTP 401 为收到响应。' }
  ] });
  assert.equal(run('put', state, packet).status, 0);
  return state;
};

test('creates blocks from UTF-8 BOM packet, keeps Unicode/zero/unknown and no page', () => {
  const state = path.join(workspace, '中文.json');
  const packet = write('bom.json', { title: '当前关系', expectedRevision: 0, blocks: [{ id: 'facts', title: '已有证据', markdown: '0 ms / unknown / CNY / HTTP 401' }] }, true);
  const before = fs.readFileSync(packet);
  const r = run('put', state, packet);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(read(state).blocks[0].markdown, '0 ms / unknown / CNY / HTTP 401');
  assert.equal(read(state).revision, 1);
  assert.equal(JSON.parse(r.stdout).rendered, false);
  assert.deepEqual(fs.readFileSync(packet), before);
  assert.equal(fs.readdirSync(workspace).some(n => n.endsWith('.html')), false);
});

test('replacement retains unrelated block, position and extras; read returns only selected block', () => {
  const state = initial('replace');
  const first = read(state); first.blocks[1].sources = ['actual-artifact']; write('replace.json', first);
  const unrelated = read(state).blocks[1];
  const packet = write('replace-update.json', { expectedRevision: 1, blocks: [{ id: 'path', title: '新路径', markdown: '修正后的关系' }] });
  assert.equal(run('put', state, packet).status, 0);
  const result = read(state);
  assert.deepEqual(result.blocks[1], unrelated);
  assert.deepEqual(result.blocks.map(b => b.id), ['path', 'evidence']);
  const local = JSON.parse(run('read', state, 'path').stdout);
  assert.equal(local.block.markdown, '修正后的关系');
  assert.equal(local.blocks, undefined);
  assert.equal(JSON.parse(run('read', state).stdout).blocks[0].markdown, undefined);
});

test('inserts at declared position; unknown anchor and duplicate packet fail atomically', () => {
  const state = initial('insert');
  assert.equal(run('put', state, write('insert-good.json', { blocks: [{ id: 'question', title: '未解问题', markdown: '还缺来源', after: 'path' }] })).status, 0);
  assert.deepEqual(read(state).blocks.map(b => b.id), ['path', 'question', 'evidence']);
  for (const packet of [
    { blocks: [{ id: 'new', title: '新项', markdown: '内容', after: 'absent' }] },
    { blocks: [{ id: 'new', title: '一', markdown: '内容' }, { id: 'new', title: '二', markdown: '内容' }] }
  ]) {
    const before = fs.readFileSync(state);
    assert.equal(run('put', state, write('insert-bad.json', packet)).status, 1);
    assert.deepEqual(fs.readFileSync(state), before);
  }
});

test('stale revision and invalid existing state are rejected without changes', () => {
  const state = initial('stale');
  const before = fs.readFileSync(state);
  assert.equal(run('put', state, write('stale-packet.json', { expectedRevision: 0, blocks: [{ id: 'path', title: '旧修改', markdown: '过时' }] })).status, 1);
  assert.deepEqual(fs.readFileSync(state), before);
  const invalid = write('invalid-state.json', { ...read(state), blocks: [read(state).blocks[0], read(state).blocks[0]] });
  const broken = fs.readFileSync(invalid);
  assert.equal(run('read', invalid).status, 1);
  assert.deepEqual(fs.readFileSync(invalid), broken);
});

test('actual render with skin preserves state and values; temporary draft/raw files removed', () => {
  const state = initial('render');
  const before = fs.readFileSync(state);
  const page = path.join(workspace, 'reading.html');
  const result = run('render', state, page, '--skin');
  assert.equal(result.status, 0, result.stderr);
  const html = fs.readFileSync(page, 'utf8');
  for (const text of ['0 ms', 'unknown', 'CNY', 'HTTP 401', 'data-readout-skin']) assert.ok(html.includes(text), text);
  assert.deepEqual(fs.readFileSync(state), before);
  assert.equal(JSON.parse(result.stdout).browserOpened, false);
  assert.equal(fs.readdirSync(workspace).some(n => n.startsWith('.workbench-')), false);
});

test('render rejects state aliases including Windows case and hardlink', () => {
  const state = initial('alias');
  const before = fs.readFileSync(state);
  assert.equal(run('render', state, state).status, 1);
  if (process.platform === 'win32') assert.equal(run('render', state, state.toUpperCase()).status, 1);
  const alias = path.join(workspace, 'state-alias.html'); fs.linkSync(state, alias);
  assert.equal(run('render', state, alias).status, 1);
  assert.deepEqual(fs.readFileSync(state), before);
});

test('real invalid diagram fails rendering while retaining current workbench', () => {
  const state = initial('bad-render');
  assert.equal(run('put', state, write('bad-render-packet.json', { blocks: [{ id: 'path', title: '路径', markdown: '```flow\nA -> [未闭合\n```' }] })).status, 0);
  const before = fs.readFileSync(state);
  const result = run('render', state, path.join(workspace, 'broken.html'));
  assert.equal(result.status, 1);
  assert.deepEqual(fs.readFileSync(state), before);
  assert.equal(fs.readdirSync(workspace).some(n => n.startsWith('.workbench-')), false);
});

test('unsafe imported revision and maximum safe increment fail without changing state', () => {
  const state = initial('safe-limit');
  const data = read(state);
  data.revision = Number.MAX_SAFE_INTEGER + 1;
  write('safe-limit.json', data);
  let before = fs.readFileSync(state);
  assert.equal(run('read', state).status, 1);
  assert.equal(run('put', state, write('unsafe-packet.json', { expectedRevision: data.revision, blocks: [{ id: 'path', title: '路径', markdown: '内容' }] })).status, 1);
  assert.deepEqual(fs.readFileSync(state), before);
  data.revision = Number.MAX_SAFE_INTEGER;
  write('safe-limit.json', data);
  before = fs.readFileSync(state);
  assert.equal(run('read', state).status, 0);
  assert.equal(run('put', state, write('overflow-packet.json', { expectedRevision: data.revision, blocks: [{ id: 'path', title: '路径', markdown: '内容' }] })).status, 1);
  assert.deepEqual(fs.readFileSync(state), before);
});

test('source-root preflight retains existing page on a wrong root', () => {
  const state = initial('source-root');
  const page = path.join(workspace, 'kept.html'); fs.writeFileSync(page, 'existing page');
  const selected = path.join(workspace, 'different-root'); fs.mkdirSync(selected);
  assert.equal(run('render', state, page, '--skin', '--sources', selected).status, 1);
  assert.equal(fs.readFileSync(page, 'utf8'), 'existing page');
  assert.equal(read(state).revision, 1);
});

test('link-enabled render preserves a referenced source aliased by its page output', () => {
  const state = initial('linked-alias');
  assert.equal(run('put', state, write('linked-alias-packet.json', { blocks: [{ id:'path', title:'源', markdown:'[源](alias-original.txt)' }] })).status, 0);
  const source = path.join(workspace, 'alias-original.txt'); fs.writeFileSync(source, 'original source bytes');
  const page = path.join(workspace, 'linked-alias.html'); fs.linkSync(source, page);
  const before = fs.readFileSync(source);
  assert.equal(run('render', state, page, '--sources', workspace).status, 1);
  assert.deepEqual(fs.readFileSync(source), before);
  assert.deepEqual(fs.readFileSync(page), before);
});

test.after(() => {
  // mkdtemp-owned leaf root only; no cross-shell filesystem command.
  const expectedParent = path.resolve(os.tmpdir());
  assert.equal(path.dirname(path.resolve(workspace)), expectedParent);
  assert.ok(path.basename(workspace).startsWith('result-workbench-'));
  fs.rmSync(workspace, { recursive: true });
});

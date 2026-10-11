const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { readFileSync, writeFileSync, mkdtempSync, linkSync, existsSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { createHash } = require('node:crypto');
const renderer = resolve(__dirname, '../../skills/result-explainer/scripts/render.mjs');
const root = mkdtempSync(join(tmpdir(), 'result-explainer-check-'));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const run = (a, b) => spawnSync(process.execPath, [renderer, a, b], { encoding: 'utf8', timeout: 35000 });

test('content, values and condition retained in complete local page', () => {
  const input = join(root, 'content.md');
  const output = join(root, 'page.html');
  const text = readFileSync(join(__dirname, 'renderer-fixture.md'), 'utf8') +
    '\n\n## 精度\n编号 `9007199254740993`，金额 `0.010000`。\n';
  writeFileSync(input, text);
  const before = sha(input);
  const r = run(input, output);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(sha(input), before);
  const html = readFileSync(output, 'utf8');
  for (const value of ['9007199254740993', '0.010000', 'unknown', 'CNY', '401', '其他服务器使用同一份出口认证'])
    assert.ok(html.includes(value), value);
  assert.ok(html.includes('<svg'));
  assert.equal(JSON.parse(r.stdout).browserOpened, false);
});

test('malformed diagram is a failure, not an empty successful page', () => {
  const input = join(root, 'malformed.md');
  const output = join(root, 'malformed.html');
  writeFileSync(input, '---\ntitle: 错误正控\n---\n## 关系\n```flow\nA -> [未闭合\n```\n');
  const r = run(input, output);
  assert.notEqual(r.status, 0);
  assert.equal(existsSync(output), false);
});

test('Windows case alias does not overwrite original draft', { skip: process.platform !== 'win32' }, () => {
  const input = join(root, 'MixedCase.md');
  writeFileSync(input, '# 原稿保留\n');
  const before = sha(input);
  const r = run(input, input.toUpperCase());
  assert.notEqual(r.status, 0);
  assert.equal(sha(input), before);
});

test('hardlink alias does not overwrite original draft', () => {
  const input = join(root, 'original.md');
  const output = join(root, 'alias.html');
  writeFileSync(input, '# 原始内容\n');
  linkSync(input, output);
  const before = sha(input);
  const r = run(input, output);
  assert.notEqual(r.status, 0);
  assert.equal(sha(input), before);
  assert.equal(sha(output), before);
});

test('empty content is reported and not rendered', () => {
  const input = join(root, 'empty.md');
  const output = join(root, 'empty.html');
  writeFileSync(input, ' \n');
  const r = run(input, output);
  assert.notEqual(r.status, 0);
  assert.equal(existsSync(output), false);
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const script = path.resolve(__dirname, '../../skills/result-explainer/scripts/artifact-links.mjs');
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'readout-links-'));
const root = path.join(base, 'root'); fs.mkdirSync(root);
const page = path.join(root, 'page.html');
const run = () => spawnSync(process.execPath, [script, page, root], { encoding: 'utf8', timeout: 5000 });

test('real local text links become HTML views with escaped original content and a return path', () => {
  const original = '{"note":"<script>bad()</script>","value":0,"state":"unknown"}';
  const source = path.join(root, 'layout.json'); fs.writeFileSync(source, original);
  fs.writeFileSync(page, '<html><body><a href="layout.json">布局</a><a href="#panel-A">目录</a><a href="https://example.com">外部</a></body></html>');
  const result = run(); assert.equal(result.status, 0, result.stderr);
  const receipt = JSON.parse(result.stdout); assert.equal(receipt.converted.length, 1);
  const view = fs.readFileSync(path.join(root, receipt.converted[0].view), 'utf8');
  assert.ok(view.includes('&lt;script&gt;bad()&lt;/script&gt;'));
  assert.ok(!view.includes('<script>bad()'));
  assert.ok(view.includes('href="../page.html"'));
  assert.ok(view.includes('download'));
  assert.equal(fs.readFileSync(source, 'utf8'), original);
  assert.ok(fs.readFileSync(page, 'utf8').includes('href="#panel-A"'));
  assert.ok(fs.readFileSync(page, 'utf8').includes('href="https://example.com"'));
});

test('Chinese filenames, UTF-8 BOM, Markdown fragments and UTF-16LE are preserved', () => {
  fs.writeFileSync(path.join(root, '说明 文档.md'), '\uFEFF# 深入细节\n\n原文 0 CNY');
  fs.writeFileSync(path.join(root, 'wide.txt'), Buffer.concat([Buffer.from([255,254]),Buffer.from('中文内容','utf16le')]));
  fs.writeFileSync(page, '<html><body><a data-href="wrong.json" href = "说明%20文档.md#深入细节">文档</a><a href="wide.txt">文本</a></body></html>');
  const result = run(); assert.equal(result.status, 0, result.stderr);
  const receipt = JSON.parse(result.stdout); assert.equal(receipt.converted.length, 2);
  const first = receipt.converted[0].view.split('#')[0];
  assert.ok(fs.readFileSync(path.join(root, first), 'utf8').includes('id="深入细节"'));
  assert.ok(receipt.converted[0].view.endsWith('#深入细节'));
  assert.ok(fs.readFileSync(path.join(root, receipt.converted[1].view), 'utf8').includes('中文内容'));
  assert.ok(fs.readFileSync(page, 'utf8').includes('data-href="wrong.json"'));
});

test('unavailable, out-of-root and unsupported encoding remain explicit skipped results', () => {
  fs.writeFileSync(path.join(base, 'outside.txt'), 'outside');
  fs.writeFileSync(path.join(root, 'invalid.txt'), Buffer.from([255,1,2]));
  fs.writeFileSync(page, '<html><body><a href="missing.md">缺失</a><a href="../outside.txt">外部</a><a href="invalid.txt">编码</a><a href="file:///blocked.md">协议</a></body></html>');
  const result = run(); assert.equal(result.status, 0, result.stderr);
  const receipt = JSON.parse(result.stdout); assert.equal(receipt.converted.length, 0); assert.equal(receipt.skipped.length, 3);
  assert.ok(fs.readFileSync(page, 'utf8').includes('file:///blocked.md'));
  assert.equal(fs.readFileSync(path.join(base, 'outside.txt'), 'utf8'), 'outside');
});

test('a different existing file at the generated view path is kept', () => {
  fs.writeFileSync(path.join(root, 'data.json'), '{"a":1}');
  const html = '<html><body><a href="data.json">数据</a></body></html>';
  fs.writeFileSync(page, html);
  let result = run(); assert.equal(result.status, 0, result.stderr);
  const view = path.join(root, JSON.parse(result.stdout).converted[0].view);
  fs.writeFileSync(view, 'other owner');fs.writeFileSync(page, html);
  result = run(); assert.equal(result.status, 1);
  assert.equal(fs.readFileSync(view, 'utf8'), 'other owner');
  assert.equal(fs.readFileSync(page, 'utf8'), html);
});

test('linked source hardlink alias is rejected with both files unchanged', () => {
  const source = path.join(root, 'alias.txt');
  fs.writeFileSync(source, '<html><a href="alias.txt">source</a></html>');
  const aliasPage = path.join(root, 'alias.html'); fs.linkSync(source, aliasPage);
  const before = fs.readFileSync(source);
  const result = spawnSync(process.execPath, [script, aliasPage, root], { encoding:'utf8' });
  assert.equal(result.status, 1);
  assert.deepEqual(fs.readFileSync(source), before);
  assert.deepEqual(fs.readFileSync(aliasPage), before);
});

test('entity-encoded apostrophes and single-quoted page names resolve correctly', () => {
  fs.writeFileSync(path.join(root, "it's.md"), 'quoted source');
  const customPage = path.join(root, "reader's.html");
  fs.writeFileSync(customPage, '<html><a href=\'it&amp;#39;s.md\'>source</a></html>');
  const result = spawnSync(process.execPath, [script, customPage, root], { encoding:'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const receipt = JSON.parse(result.stdout); assert.equal(receipt.converted.length, 1);
  const html = fs.readFileSync(customPage, 'utf8');
  assert.ok(html.includes('href=".reader%27s.html-sources/'));
  const view = path.join(root, decodeURIComponent(receipt.converted[0].view));
  assert.ok(fs.readFileSync(view, 'utf8').includes('quoted source'));
  assert.equal(fs.readFileSync(path.join(root, "it's.md"), 'utf8'), 'quoted source');
});

test.after(() => {
  assert.equal(path.dirname(path.resolve(base)), path.resolve(os.tmpdir()));
  assert.ok(path.basename(base).startsWith('readout-links-'));
  fs.rmSync(base, { recursive: true });
});

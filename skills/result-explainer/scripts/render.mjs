import { spawnSync } from 'node:child_process';
import { statSync, readFileSync, writeFileSync, renameSync, unlinkSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { randomUUID } from 'node:crypto';
import reading from './explore/decorate.cjs';
import skin from './readout-skin/apply-skin.cjs';

const [draftArg, pageArg, ...extra] = process.argv.slice(2);
const allowed = new Set(['--skin', '--explore', '--editorial']);
if (!draftArg || !pageArg || extra.some(x => !allowed.has(x)) || new Set(extra).size !== extra.length) {
  console.error('Usage: node render.mjs <content.md> <page.html> [--skin] [--explore] [--editorial]');
  process.exit(2);
}
const draft = resolve(draftArg);
const page = resolve(pageArg);
function sameFile(a, b) {
  const name = p => process.platform === 'win32' ? p.toLowerCase() : p;
  if (name(a) === name(b)) return true;
  try {
    const x = statSync(a, { bigint: true });
    const y = statSync(b, { bigint: true });
    return x.ino !== 0n && x.dev === y.dev && x.ino === y.ino;
  } catch {
    return false;
  }
}
if (sameFile(draft, page)) {
  console.error('Content draft and rendered page must have distinct paths.');
  process.exit(2);
}
const vendor = join(dirname(fileURLToPath(import.meta.url)), 'vendor', 'am.mjs');
const started = performance.now();
mkdirSync(dirname(page), { recursive: true });
const staged = join(dirname(page), `.result-explainer-${randomUUID()}.html`);
try {
const result = spawnSync(process.execPath,
  [vendor, 'render', draft, '-o', staged, '--no-open', '--style', 'off', ...(extra.includes('--editorial') ? ['--theme', 'paper'] : [])], {
    encoding: 'utf8', timeout: 30000, windowsHide: true,
    env: { ...process.env, AM_HOME: join(dirname(page), '.result-explainer-runtime'), AM_NO_OPEN: '1', AM_NO_UPDATE_CHECK: '1' }
  });
if (result.error || result.status !== 0) {
  throw Error(result.error?.message || result.stderr || result.stdout || 'Rendering failed');
}
let html = readFileSync(staged, 'utf8');
if (!html.includes('<html') || !html.includes('</html>')) {
  throw Error('Compiler output is not a complete HTML document.');
}
if (extra.includes('--skin')) html = skin.decorate(html);
if (extra.includes('--explore')) html = reading.explore(html);
if (extra.includes('--editorial')) html = reading.editorial(html);
writeFileSync(staged, html, 'utf8');
renameSync(staged, page);
const notices = (result.stdout || '').split(/\r?\n/).filter(line => /^\s*(html |code |diagram |L\d+ )/.test(line)).map(line => line.trim());
console.log(JSON.stringify({ draft, page, bytes: statSync(page).size,
  renderMs: Math.round((performance.now() - started) * 100) / 100, browserOpened: false, notices,
  reading: extra.includes('--explore') ? 'explore' : 'document', editorial: extra.includes('--editorial') }));
} catch (error) {
  console.error(error.message); process.exitCode = 1;
} finally {
  if (existsSync(staged)) unlinkSync(staged);
}

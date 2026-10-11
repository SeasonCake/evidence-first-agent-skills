'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function decorate(html, options = {}) {
  if (!/<main\s+class="am-doc"/.test(html)) throw Error('Expected a document from the focused explanation renderer');
  if (html.includes('data-readout-skin=')) throw Error('This page already has the reading skin');
  for (const token of ['</head>', '</body>', '<body>']) {
    if (!html.includes(token)) throw Error('Expected HTML marker missing: ' + token);
  }
  const css = fs.readFileSync(path.join(__dirname, 'readout.css'), 'utf8');
  const script = fs.readFileSync(path.join(__dirname, 'readout.js'), 'utf8');
  html = html.replace('</head>', `<style data-readout-skin="editorial">${css}</style></head>`);
  if (options.brand || options.nav?.length) {
    const links = (options.nav || []).map(item => `<a href="${esc(item.href)}"${item.current ? ' aria-current="page"' : ''}>${esc(item.title)}</a>`).join('');
    html = html.replace('<body>', `<body><div class="readout-masthead"><div class="readout-brand">${esc(options.brand || '')}</div>${links ? `<nav aria-label="${esc(options.navLabel || '相关页面')}">${links}</nav>` : ''}</div>`);
  }
  if (options.kicker) html = html.replace('<header class="am-head">', `<header class="am-head"><p class="readout-kicker">${esc(options.kicker)}</p>`);
  return html.replace('</body>', `<script data-readout-interactions>${script}</script></body>`);
}

function applyFile(input, output) {
  input = path.resolve(input); output = path.resolve(output);
  const norm = value => process.platform === 'win32' ? value.toLowerCase() : value;
  if (norm(input) === norm(output)) throw Error('Choose a separate output path to keep the source');
  if (fs.existsSync(output)) {
    const left = fs.statSync(input), right = fs.statSync(output);
    if (left.dev === right.dev && left.ino === right.ino) throw Error('Output aliases the source file');
  }
  const source = fs.readFileSync(input);
  const result = decorate(source.toString('utf8'));
  fs.writeFileSync(output, result, 'utf8');
  const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
  const preserved = sha(source) === sha(fs.readFileSync(input));
  if (!preserved) throw Error('Source changed during styling');
  return {input, output, bytes:Buffer.byteLength(result), sourcePreserved:preserved, sourceSha256:sha(source), outputSha256:sha(result)};
}

module.exports = {decorate, applyFile};
if (require.main === module) {
  try {
    const args = process.argv.slice(2);
    if (args.length !== 2) throw Error('Usage: node apply-skin.cjs <renderer-output.html> <styled-output.html>');
    console.log(JSON.stringify(applyFile(...args)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

'use strict';
const fs = require('node:fs');
const path = require('node:path');

function identify(html, blocks) {
  const section = /<section class="am-panel([^\"]*)" id="([^\"]+)"([^>]*)>/g;
  if (!blocks.length || [...html.matchAll(section)].length !== blocks.length ||
      [...html.matchAll(/<header class="am-panel-head">/g)].length !== blocks.length)
    throw Error('Each workbench block needs exactly one topic. Use ### or deeper headings inside blocks.');
  if (html.includes('id="readout-block-map"')) throw Error('Workbench identity is already present.');
  const ids = new Set();
  for (const block of blocks) {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(block.id) || ids.has(block.id)) throw Error('Invalid or duplicate block identity.');
    ids.add(block.id);
    for (const proposed of [`panel-block-${block.id}`, `block-${block.id}`])
      if (html.includes(`id="${proposed}"`)) throw Error('A content anchor conflicts with a stable block identity.');
  }
  const aliases = []; let index = 0;
  html = html.replace(section, (_all, cls, previous, extra) => {
    const id = blocks[index++].id; aliases.push([previous, `panel-block-${id}`]);
    return `<section class="am-panel${cls}" id="panel-block-${id}" data-readout-block-id="${id}"${extra}><span class="readout-anchor" id="${previous}"></span><span class="readout-anchor" id="block-${id}"></span>`;
  });
  for (const [oldId, newId] of aliases) html = html.replaceAll(`href="#${oldId}"`, `href="#${newId}"`);
  const mapping = JSON.stringify(blocks.map(b => ({ id: b.id }))).replace(/</g, '\\u003c');
  return html.replace('</main>', `</main><script type="application/json" id="readout-block-map">${mapping}</script>`);
}

function explore(html, blocks = []) {
  if (!/<main\s+class="am-doc"/.test(html)) throw Error('Progressive reading needs template: doc. Use a sheet for simultaneous comparisons.');
  if (/class="am-panel[^\"]*am-panel--bare/.test(html)) throw Error('Progressive topics need titles. Remove {bare}, or render without --explore.');
  if (html.includes('data-readout-explore')) throw Error('Progressive reading is already present.');
  if (blocks.length) html = identify(html, blocks);
  const css = fs.readFileSync(path.join(__dirname, 'explore.css'), 'utf8');
  const script = fs.readFileSync(path.join(__dirname, 'explore.js'), 'utf8');
  return html.replace('</head>', `<style data-readout-explore>${css}</style></head>`)
    .replace('</main>', `</main><script>${script}</script>`);
}

function editorial(html) {
  if (html.includes('data-readout-editorial')) throw Error('Editorial palette is already present.');
  const css = fs.readFileSync(path.join(__dirname, 'editorial.css'), 'utf8');
  return html.replace('</head>', `<style data-readout-editorial>${css}</style></head>`);
}
module.exports = { identify, explore, editorial };

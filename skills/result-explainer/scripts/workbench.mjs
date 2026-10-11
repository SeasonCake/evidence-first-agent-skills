import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { adaptArtifactLinks } from './artifact-links.mjs';
import reading from './explore/decorate.cjs';

const directory = path.dirname(fileURLToPath(import.meta.url));
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const fail = message => { throw new Error(message); };
const readJSON = filename => JSON.parse(fs.readFileSync(filename, 'utf8').replace(/^\uFEFF/, ''));
const title = value => typeof value === 'string' && value.trim() && !/[\r\n]/.test(value);
const id = value => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(value);
function aliases(a, b) {
  a = path.resolve(a); b = path.resolve(b);
  const normalized = value => process.platform === 'win32' ? value.toLowerCase() : value;
  if (normalized(a) === normalized(b)) return true;
  if (fs.existsSync(a) && fs.existsSync(b)) {
    const left = fs.statSync(a, { bigint: true }), right = fs.statSync(b, { bigint: true });
    return left.dev === right.dev && left.ino === right.ino;
  }
  return false;
}
function validate(state) {
  if (!object(state) || state.version !== 1 || !Number.isSafeInteger(state.revision) || state.revision < 0 || !title(state.title) || typeof state.intro !== 'string' || !Array.isArray(state.blocks)) fail('Invalid workbench state.');
  const ids = new Set();
  for (const block of state.blocks) {
    if (!object(block) || !id(block.id) || !title(block.title) || typeof block.markdown !== 'string' || !block.markdown.trim() || ids.has(block.id)) fail('Invalid or duplicate block in workbench state.');
    ids.add(block.id);
  }
  return state;
}
function atomicJSON(filename, value) {
  const temporary = `${filename}.tmp-${crypto.randomUUID()}`;
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  try {
    fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
    fs.renameSync(temporary, filename);
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
  }
}
function put(filename, updatePath) {
  if (aliases(filename, updatePath)) fail('The update packet must be separate from the workbench.');
  const update = readJSON(updatePath);
  const allowed = new Set(['title', 'intro', 'expectedRevision', 'blocks']);
  if (!object(update) || Object.keys(update).some(k => !allowed.has(k)) || !Array.isArray(update.blocks) || !update.blocks.length) fail('Expected an update packet with blocks.');
  const state = fs.existsSync(filename) ? validate(readJSON(filename)) : { version: 1, revision: 0, title: update.title, intro: '', blocks: [] };
  if (update.expectedRevision !== undefined && (!Number.isSafeInteger(update.expectedRevision) || update.expectedRevision !== state.revision)) fail('Revision changed; read the current block before merging.');
  if (update.title !== undefined) { if (!title(update.title)) fail('Invalid workbench title.'); state.title = update.title; }
  if (update.intro !== undefined) { if (typeof update.intro !== 'string') fail('Invalid intro.'); state.intro = update.intro; }
  const seen = new Set();
  for (const block of update.blocks) {
    if (!object(block) || Object.keys(block).some(k => !['id', 'title', 'markdown', 'after'].includes(k)) || !id(block.id) || !title(block.title) || typeof block.markdown !== 'string' || !block.markdown.trim() || seen.has(block.id)) fail('Invalid or duplicate update block.');
    seen.add(block.id);
    const index = state.blocks.findIndex(old => old.id === block.id);
    const next = { id: block.id, title: block.title, markdown: block.markdown };
    if (index >= 0) {
      if (block.after !== undefined) fail('Replacement keeps its position; after is for a new block.');
      state.blocks[index] = { ...state.blocks[index], ...next };
    } else if (block.after !== undefined) {
      const after = state.blocks.findIndex(old => old.id === block.after);
      if (after < 0) fail('Insertion anchor does not exist.');
      state.blocks.splice(after + 1, 0, next);
    } else state.blocks.push(next);
  }
  state.revision += 1;
  validate(state);
  atomicJSON(filename, state);
  return { state: filename, revision: state.revision, changed: [...seen], blocks: state.blocks.map(b => ({ id: b.id, title: b.title })), rendered: false };
}
function read(filename, selected) {
  const state = validate(readJSON(filename));
  if (selected) {
    const block = state.blocks.find(b => b.id === selected);
    if (!block) fail('Block not found.');
    return { revision: state.revision, block };
  }
  return { title: state.title, intro: state.intro, revision: state.revision, blocks: state.blocks.map(b => ({ id: b.id, title: b.title })) };
}
function render(filename, output, skin, sourceRoot, explore, editorial) {
  const state = validate(readJSON(filename));
  output = path.resolve(output);
  if (aliases(filename, output)) fail('Page output aliases the workbench state.');
  if (!state.blocks.length) fail('No blocks to render.');
  if (sourceRoot) {
    const root = fs.realpathSync(path.resolve(sourceRoot));
    let existing = output;
    while (!fs.existsSync(existing)) existing = path.dirname(existing);
    const resolved = path.join(fs.realpathSync(existing), path.relative(existing, output));
    const relative = path.relative(root, resolved);
    if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) fail('The page must be inside the selected source root.');
  }
  fs.mkdirSync(path.dirname(output), { recursive: true });
  const draft = path.join(path.dirname(output), `.workbench-draft-${crypto.randomUUID()}.md`);
  const ready = path.join(path.dirname(output), `.workbench-ready-${crypto.randomUUID()}.html`);
  const content = `---\ntitle: ${JSON.stringify(state.title)}\ntemplate: doc\ntheme: shadcn\n---\n${state.intro}\n\n` + state.blocks.map(b => `## ${b.title}\n\n${b.markdown}`).join('\n\n');
  const run = args => {
    const result = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024, windowsHide: true });
    if (result.error || result.status !== 0) fail(result.error?.message || result.stderr.trim() || 'Renderer failed.');
    return JSON.parse(result.stdout);
  };
  try {
    fs.writeFileSync(draft, content, { encoding: 'utf8', flag: 'wx' });
    const rendered = run([path.join(directory, 'render.mjs'), draft, ready, ...(skin ? ['--skin'] : []), ...(editorial ? ['--editorial'] : [])]);
    const html = fs.readFileSync(ready, 'utf8');
    fs.writeFileSync(ready, explore ? reading.explore(html, state.blocks) : reading.identify(html, state.blocks), 'utf8');
    const links = sourceRoot ? adaptArtifactLinks(ready, sourceRoot, output) : undefined;
    fs.renameSync(ready, output);
    return { state: filename, revision: state.revision, page: output, bytes: fs.statSync(output).size, browserOpened: false, reading: explore ? 'explore' : 'document', notices: rendered.notices, links };
  } finally {
    if (fs.existsSync(draft)) fs.unlinkSync(draft);
    if (fs.existsSync(ready)) fs.unlinkSync(ready);
  }
}
try {
  const [action, filename, argument, ...options] = process.argv.slice(2);
  if (!filename) fail('Usage: workbench.mjs put state.json update.json | read state.json [id] | render state.json page.html [--skin] [--explore] [--editorial] [--sources root]');
  const statePath = path.resolve(filename);
  let result;
  if (action === 'put' && argument && !options.length) result = put(statePath, path.resolve(argument));
  else if (action === 'read' && !options.length) result = read(statePath, argument);
  else if (action === 'render' && argument) {
    let skin = false, sourceRoot, explore = false, editorial = false;
    for (let i = 0; i < options.length; i++) {
      if (options[i] === '--skin' && !skin) skin = true;
      else if (options[i] === '--explore' && !explore) explore = true;
      else if (options[i] === '--editorial' && !editorial) editorial = true;
      else if (options[i] === '--sources' && sourceRoot === undefined && options[i + 1]) sourceRoot = options[++i];
      else fail('Invalid rendering option.');
    }
    result = render(statePath, argument, skin, sourceRoot, explore, editorial);
  }
  else fail('Invalid workbench command.');
  process.stdout.write(JSON.stringify(result) + '\n');
} catch (error) {
  process.stderr.write(error.message + '\n');
  process.exitCode = 1;
}

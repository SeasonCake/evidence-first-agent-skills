import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const within = (root, filename) => { const relative = path.relative(root, filename); return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative)); };
const textTypes = new Set(['.md', '.json', '.txt', '.py', '.js', '.mjs', '.cjs', '.css', '.yaml', '.yml', '.ps1', '.csv', '.tex']);
const portable = value => value.split(path.sep).join('/').split('/').map(part => encodeURIComponent(part).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())).join('/');
const decodeEntities = value => value.replace(/&(amp|quot|apos|lt|gt|nbsp|#\d+|#x[0-9a-f]+);/gi, (all, token) => {
  const named = { amp:'&', quot:'"', apos:"'", lt:'<', gt:'>', nbsp:'\u00A0' };
  if (!token.startsWith('#')) return named[token.toLowerCase()];
  const numeric = token[1].toLowerCase() === 'x' ? parseInt(token.slice(2), 16) : Number(token.slice(1));
  return Number.isInteger(numeric) && numeric >= 0 && numeric <= 0x10ffff ? String.fromCodePoint(numeric) : all;
});
function prospectiveRealPath(filename) {
  let existing = filename;
  while (!fs.existsSync(existing)) existing = path.dirname(existing);
  return path.join(fs.realpathSync(existing), path.relative(existing, filename));
}
function aliases(a, b) {
  const x = fs.statSync(a, { bigint: true }), y = fs.statSync(b, { bigint: true });
  return x.dev === y.dev && x.ino === y.ino;
}
function atomicText(filename, text) {
  const temporary = filename + '.tmp-' + crypto.randomUUID();
  fs.writeFileSync(temporary, text, { encoding:'utf8', flag:'wx' });
  try { fs.renameSync(temporary, filename); }
  finally { if (fs.existsSync(temporary)) fs.unlinkSync(temporary); }
}

export function adaptArtifactLinks(pagePath, rootPath, destinationPage = pagePath) {
  pagePath = path.resolve(pagePath);
  destinationPage = path.resolve(destinationPage);
  if (!['.html', '.htm'].includes(path.extname(pagePath).toLowerCase())) throw Error('Select an HTML reading page.');
  const root = fs.realpathSync(path.resolve(rootPath));
  if (!within(root, fs.realpathSync(pagePath))) throw Error('The page must be inside the selected source root.');
  const source = fs.readFileSync(pagePath, 'utf8');
  if (!within(root, prospectiveRealPath(destinationPage))) throw Error('Destination page escapes selected root.');
  const folder = path.join(path.dirname(destinationPage), '.' + path.basename(destinationPage) + '-sources');
  if (!within(root, prospectiveRealPath(folder))) throw Error('Source view folder escapes selected root.');
  const converted = [], skipped = [];
  const result = source.replace(/(<a\b[^>]*?\s+href\s*=\s*)(["'])([^"']+)\2/gi, (all, prefix, quote, href) => {
    let logical = decodeEntities(href);
    if (!logical || logical.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(logical) || logical.startsWith('//')) return all;
    let target;
    try {
      // Resolve the DOM attribute first. A second decode is only a fallback for the
      // compiler's entity-encoded filenames when that first path does not exist.
      for (let attempt = 0; attempt < 4; attempt++) {
        const urlPath = decodeURIComponent(logical.split(/[?#]/)[0]);
        target = urlPath.startsWith('/') ? path.resolve(root, '.' + urlPath) : path.resolve(path.dirname(pagePath), urlPath);
        if (fs.existsSync(target)) break;
        const next = decodeEntities(logical); if (next === logical) break; logical = next;
      }
    } catch { skipped.push({ href, reason: 'Invalid local URL encoding' }); return all; }
    if (!textTypes.has(path.extname(target).toLowerCase())) return all;
    if (!fs.existsSync(target)) { skipped.push({ href, reason: 'Local file not found' }); return all; }
    target = fs.realpathSync(target);
    if (!within(root, target) || !fs.statSync(target).isFile()) { skipped.push({ href, reason: 'Outside selected source root or not a file' }); return all; }
    if (aliases(pagePath, target) || (fs.existsSync(destinationPage) && aliases(destinationPage, target))) throw Error('Page aliases a referenced source file; choose a separate page.');
    const bytes = fs.readFileSync(target);
    let content, encoding;
    try {
      if (bytes[0] === 255 && bytes[1] === 254) { if (bytes.length % 2) throw Error('Incomplete UTF-16LE'); content = bytes.subarray(2).toString('utf16le'); encoding = 'UTF-16LE'; }
      else { content = new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, ''); encoding = 'UTF-8'; }
    } catch { skipped.push({ href, reason: 'Text encoding is not supported' }); return all; }
    const sha = crypto.createHash('sha256').update(bytes).digest('hex');
    const filename = crypto.createHash('sha256').update(path.relative(root, target)).digest('hex').slice(0, 16) + '.html';
    fs.mkdirSync(folder, { recursive: true });
    if (!within(root, fs.realpathSync(folder))) throw Error('Source view folder escapes selected root.');
    const viewPath = path.join(folder, filename);
    const back = portable(path.relative(folder, destinationPage));
    const raw = portable(path.relative(folder, target));
    const relative = path.relative(root, target).split(path.sep).join('/');
    const slugs = new Map();
    const displayed = path.extname(target).toLowerCase() === '.md' ? content.split('\n').map(line => {
      const heading = /^#{1,6}\s+(.+?)\s*#*$/.exec(line);
      if (!heading) return escape(line);
      const slug = heading[1].toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
      const seen = slugs.get(slug) || 0; slugs.set(slug, seen + 1);
      return `<span id="${escape(slug + (seen ? '-' + seen : ''))}">${escape(line)}</span>`;
    }).join('\n') : escape(content);
    const view = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="result-explainer-source-view" content="1"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(path.basename(target))} · 文件阅读</title><style>body{max-width:1100px;margin:28px auto;padding:0 20px;font:16px/1.65 system-ui;background:#f7f8fa;color:#18252e}a{color:#076b72}h1{font-size:25px}p{overflow-wrap:anywhere}pre{background:white;border:1px solid #dce4e6;border-radius:10px;padding:20px;white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.6 ui-monospace,Consolas,monospace}.meta{font-size:13px;color:#52636d}</style><body><p><a href="${back}">返回关系笔记</a> · <a href="${raw}" download>下载原文件</a></p><h1>${escape(path.basename(target))}</h1><p class="meta">${escape(relative)} · ${bytes.length} bytes · ${encoding}原文阅读</p><pre>${displayed}</pre><p class="meta">源文件 SHA-256: ${sha}。阅读视图不修改原文件；源文件变化后重新渲染以更新此视图。</p></body></html>`;
    if (fs.existsSync(viewPath) && !fs.readFileSync(viewPath, 'utf8').includes('name="result-explainer-source-view"')) throw Error('A different file occupies the generated view path.');
    atomicText(viewPath, view);
    const fragment = logical.includes('#') ? logical.slice(logical.indexOf('#')) : '';
    const link = portable(path.relative(path.dirname(destinationPage), viewPath)) + fragment;
    converted.push({ href, view: link, sourceSha256: sha });
    return prefix + '"' + escape(link) + '"';
  });
  atomicText(pagePath, result);
  return { page: destinationPage, sourceRoot: root, converted, skipped };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [page, root, ...extra] = process.argv.slice(2);
    if (!page || !root || extra.length) throw Error('Usage: artifact-links.mjs page.html source-root');
    console.log(JSON.stringify(adaptArtifactLinks(page, root)));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}

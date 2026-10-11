/* Progressive enhancement. The original document remains readable without JavaScript. */
(() => {
  const main = document.querySelector('main.am-doc');
  if (!main) return;
  const panels = [...main.querySelectorAll('.am-doc-body > .am-panel')];
  if (!panels.length) return;
  const cn = document.documentElement.lang.startsWith('zh');
  const hant = /Hant|TW|HK/i.test(document.documentElement.lang);
  const text = cn ? {
    overview: hant ? '總覽' : '总览', back: hant ? '回到總覽' : '回到总览', all: hant ? '展開全文' : '展开全文',
    label: hant ? '先看全貌，再選擇深入' : '先看全貌，再选择深入', hint: hant ? '選擇一個主題，展開細節與依據。' : '选择一个主题，展开细节与依据。',
    enter: hant ? '深入閱讀' : '深入阅读', current: hant ? '目前主題' : '当前主题'
  } : { overview: 'Overview', back: 'Back to overview', all: 'Read all', label: 'The whole picture, then the details', hint: 'Choose a topic to inspect its reasoning and evidence.', enter: 'Explore', current: 'Current topic' };
  const make = (tag, cls, value) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value) el.textContent = value;
    return el;
  };
  const hash = value => {
    let n = 2166136261;
    for (const c of value) { n ^= c.codePointAt(0); n = Math.imul(n, 16777619); }
    return (n >>> 0).toString(36);
  };
  const used = new Set([...document.querySelectorAll('[id]')].map(el => el.id));
  const unique = proposed => { let id = proposed, n = 2; while (used.has(id)) id = `${proposed}-${n++}`; used.add(id); return id; };
  const overview = make('section', 'readout-overview');
  overview.id = unique('readout-overview');
  const nav = make('nav', 'readout-nav'); nav.setAttribute('aria-label', text.current);
  const back = make('a', 'readout-back', text.back); back.href = `#${overview.id}`;
  const current = make('span', 'readout-current', text.overview); current.setAttribute('aria-live', 'polite');
  const all = make('a', 'readout-all', text.all); all.href = '#readout-all';
  nav.append(back, current, all);
  overview.append(make('h2', 'readout-overview-title', text.label), make('p', 'readout-overview-hint', text.hint));
  const grid = make('div', 'readout-topics'); overview.append(grid);
  const topics = [];
  const generatedDetails = [];

  // Keep the actual paragraph/table/diagram nodes. Moving them does not retype values
  // or drop their anchors, event handlers, embedded media, or feedback identity.
  function fold(container, key) {
    let cursor = container.firstElementChild;
    while (cursor) {
      if (!/^H[3-6]$/.test(cursor.tagName)) { cursor = cursor.nextElementSibling; continue; }
      const heading = cursor;
      const level = Number(heading.tagName[1]);
      const details = make('details', 'readout-detail');
      const summary = make('summary');
      const content = make('div', 'readout-detail-body');
      const following = [];
      let next = heading.nextSibling;
      while (next) {
        if (next.nodeType === 1 && /^H[3-6]$/.test(next.tagName) && Number(next.tagName[1]) <= level) break;
        following.push(next); next = next.nextSibling;
      }
      if (!heading.id) heading.id = unique(`${key}-detail-${hash(heading.textContent.trim())}`);
      heading.before(details); summary.append(heading); details.append(summary, content);
      content.append(...following);
      generatedDetails.push(details);
      fold(content, heading.id);
      cursor = details.nextElementSibling;
    }
  }

  try {
    panels.forEach((panel, index) => {
      const body = panel.querySelector(':scope > .am-panel-body');
      const heading = panel.querySelector('.am-panel-head h2');
      if (!body || !heading) throw Error('A progressive topic needs a titled panel.');
      const title = heading.textContent.trim();
      const stable = panel.dataset.readoutBlockId;
      const target = stable ? `block-${stable}` : panel.id;
      const preview = [...body.querySelectorAll('.am-md > p')].find(p => p.textContent.trim())?.textContent.trim() || '';
      for (const wrapper of [...body.children]) if (wrapper.classList.contains('am-md')) wrapper.replaceWith(...wrapper.childNodes);
      body.classList.add('am-md');
      fold(body, target);
      const link = make('a', 'readout-topic'); link.href = `#${target}`;
      const label = panel.querySelector('.am-panel-id')?.textContent || String(index + 1);
      link.append(make('span', 'readout-topic-id', label), make('span', 'readout-topic-title', title));
      if (preview) link.append(make('span', 'readout-topic-preview', preview));
      link.append(make('span', 'readout-topic-enter', text.enter + ' →'));
      grid.append(link); topics.push({ panel, heading, title, target, link });
    });
    // Framework summaries are navigation, not extra paragraphs to annotate as evidence.
    const header = main.querySelector(':scope > .am-head');
    header.append(overview);
    main.querySelector('.am-doc-layout').before(nav);
    const toc = main.querySelector('.am-toc'); if (toc) toc.hidden = true;
    main.dataset.readout = 'explore';
    const collapse = () => generatedDetails.forEach(d => { d.open = false; });
    function reveal(target, focus) {
      for (let parent = target?.parentElement; parent; parent = parent.parentElement) if (parent.tagName === 'DETAILS') parent.open = true;
      if (focus && target) {
        target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'start', behavior: 'auto' });
      }
    }
    function route(focus = false) {
      let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = ''; }
      const target = id ? document.getElementById(id) : null;
      const topic = topics.find(t => t.panel === target || t.panel.contains(target));
      const readAll = id === 'readout-all';
      overview.hidden = Boolean(topic) || readAll;
      panels.forEach(panel => { panel.hidden = !(readAll || topic?.panel === panel); });
      if (readAll) generatedDetails.forEach(d => { d.open = true; });
      else if (!topic) collapse();
      current.textContent = topic ? `${text.overview} / ${topic.title}` : readAll ? text.all : text.overview;
      back.hidden = !topic && !readAll;
      all.hidden = readAll;
      if (topic) reveal(target === topic.panel || target?.classList.contains('readout-anchor') ? topic.heading : target, focus);
      else if (focus) reveal(readAll ? topics[0].heading : overview.querySelector('h2'), true);
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }
    // Hashes also work from the old TOC, local source views, copy/paste and browser Back.
    main.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const nextHash = link.getAttribute('href');
      let id; try { id = decodeURIComponent(nextHash.slice(1)); } catch { return; }
      if (!['readout-all', overview.id].includes(id) && !document.getElementById(id)) return;
      event.preventDefault();
      if (location.hash !== nextHash) history.pushState(null, '', nextHash);
      route(true);
    });
    window.addEventListener('hashchange', () => route(true));
    window.addEventListener('popstate', () => route(true));
    let printState;
    window.addEventListener('beforeprint', () => {
      printState = { hidden: panels.map(p => p.hidden), open: generatedDetails.map(d => d.open) };
      panels.forEach(p => { p.hidden = false; }); generatedDetails.forEach(d => { d.open = true; });
    });
    window.addEventListener('afterprint', () => {
      if (!printState) return;
      panels.forEach((p, i) => { p.hidden = printState.hidden[i]; });
      generatedDetails.forEach((d, i) => { d.open = printState.open[i]; }); printState = null;
    });
    route();
  } catch (error) {
    panels.forEach(p => { p.hidden = false; }); generatedDetails.forEach(d => { d.open = true; });
    overview.remove(); nav.remove(); delete main.dataset.readout;
    console.warn('Progressive reading fell back to the full document:', error.message);
  }
})();

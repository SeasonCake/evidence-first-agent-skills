const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const skill = process.env.RESULT_EXPLAINER_ROOT || path.resolve(__dirname, '../../skills/result-explainer');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'result-explore-'));
const run = (script, ...args) => spawnSync(process.execPath, [path.join(skill, 'scripts', script), ...args], { encoding:'utf8', timeout:35000 });
const write = (name, value) => { const p=path.join(temp,name);fs.writeFileSync(p,value);return p; };

test('progressive render keeps evidence and embeds the chosen navigation and palette',()=>{
  const input=write('doc.md','---\ntitle: Evidence\ntemplate: doc\n---\nOutcome with an untested condition.\n## Values\nPreserve the source.\n### Details\n9007199254740993; 0.010000 CNY; 0 ms; unknown.\n#### Deeper\nEvidence is synthetic.\n');
  const page=path.join(temp,'doc.html');const source=fs.readFileSync(input);
  const r=run('render.mjs',input,page,'--explore','--editorial');assert.equal(r.status,0,r.stderr);
  const html=fs.readFileSync(page,'utf8');
  for(const s of ['data-readout-explore','data-readout-editorial','0.010000 CNY','9007199254740993','Evidence is synthetic.']) assert.ok(html.includes(s),s);
  assert.deepEqual(fs.readFileSync(input),source);
  assert.equal(JSON.parse(r.stdout).reading,'explore');
});
test('unsupported layout fails and retains the previously delivered page',()=>{
  const input=write('sheet.md','---\ntitle: Compare\ntemplate: sheet\n---\n## Topic\nA useful comparison.\n');
  const page=write('kept.html','previous successful page');
  const r=run('render.mjs',input,page,'--explore');assert.equal(r.status,1);assert.match(r.stderr,/template: doc/);
  assert.equal(fs.readFileSync(page,'utf8'),'previous successful page');
});
test('workbench insertion keeps stable mapping and source state without creating feedback duplicates',()=>{
  const state=write('state.json',JSON.stringify({version:1,revision:3,title:'Blocks',intro:'Current state',blocks:[
    {id:'first',title:'First',markdown:'Initial summary.\n### Detail\nFirst evidence.'},
    {id:'facts',title:'Facts',markdown:'0 ms / unknown / CNY'}]}));
  const before=fs.readFileSync(state),page=path.join(temp,'workbench.html');
  const r=run('workbench.mjs','render',state,page,'--explore','--editorial');assert.equal(r.status,0,r.stderr);
  let html=fs.readFileSync(page,'utf8');
  assert.deepEqual(JSON.parse(html.match(/id="readout-block-map">([^<]+)<\/script>/)[1]),[{id:'first'},{id:'facts'}]);
  assert.deepEqual(fs.readFileSync(state),before);
  const packet=write('insert.json',JSON.stringify({expectedRevision:3,blocks:[{id:'new',title:'New',markdown:'Inserted topic.',after:'first'}]}));
  assert.equal(run('workbench.mjs','put',state,packet).status,0);
  assert.equal(run('workbench.mjs','render',state,page,'--explore').status,0);
  html=fs.readFileSync(page,'utf8');
  assert.deepEqual(JSON.parse(html.match(/id="readout-block-map">([^<]+)<\/script>/)[1]),[{id:'first'},{id:'new'},{id:'facts'}]);
});
test('extra topic inside a block cannot silently misassign feedback',()=>{
  const state=write('bad-block.json',JSON.stringify({version:1,revision:0,title:'Blocks',intro:'',blocks:[{id:'one',title:'One',markdown:'Summary.\n## Unexpected\nAnother topic.'}]}));
  const page=write('misaligned.html','known good');
  const r=run('workbench.mjs','render',state,page,'--explore');assert.equal(r.status,1);assert.match(r.stderr,/exactly one topic/);
  assert.equal(fs.readFileSync(page,'utf8'),'known good');
});
test('all workbench modes bind the same stable feedback identity before native runtime',()=>{
  const state=write('all-modes.json',JSON.stringify({version:1,revision:0,title:'Stable identity',intro:'Synthetic fixture.',blocks:[
    {id:'start',title:'Start',markdown:'First topic.'},
    {id:'evidence',title:'Evidence',markdown:'Retain this comment.'}]}));
  for(const flags of [[],['--skin'],['--editorial'],['--explore']]) {
    const page=path.join(temp,'mode-'+(flags[0]||'plain')+'.html');
    const r=run('workbench.mjs','render',state,page,...flags);assert.equal(r.status,0,r.stderr);
    const html=fs.readFileSync(page,'utf8');
    assert.ok(html.includes('id="panel-block-evidence" data-readout-block-id="evidence"'));
    assert.ok(html.includes('id="panel-B"')); // Existing deep links retain an alias even when this short page has no TOC.
    assert.equal(html.includes('href="#panel-B"'),false);
    assert.ok(html.includes('id="block-evidence"'));
    assert.equal((html.match(/id="readout-block-map"/g)||[]).length,1);
  }
});
test('workbench returns compiler warnings without discarding the current state',()=>{
  const code=Array.from({length:100},(_,i)=>`const value${i} = ${i};`).join('\n');
  const state=write('warning.json',JSON.stringify({version:1,revision:0,title:'Warning control',intro:'Synthetic code.',blocks:[{id:'code',title:'Code',markdown:'```js\n'+code+'\n```'}]}));
  const before=fs.readFileSync(state);const r=run('workbench.mjs','render',state,path.join(temp,'warning.html'));
  assert.equal(r.status,0,r.stderr);assert.ok(JSON.parse(r.stdout).notices.some(n=>n.startsWith('code ')));
  assert.deepEqual(fs.readFileSync(state),before);
});
test.after(()=>{
  assert.equal(path.dirname(path.resolve(temp)),path.resolve(os.tmpdir()));
  assert.ok(path.basename(temp).startsWith('result-explore-'));
  fs.rmSync(temp,{recursive:true,force:true});
});

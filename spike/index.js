// THROWAWAY SPIKE for ticket 01. Not production code.
const { app, core, action, constants } = require('photoshop');

const logEl = document.getElementById('log');
let logText = '';
function log(...parts) {
  const t = new Date().toISOString().slice(11, 23);
  const line = `[${t}] ` + parts.map(p => typeof p === 'string' ? p : JSON.stringify(p)).join(' ');
  logText += line + '\n';
  logEl.textContent = logText;
}
function on(id, fn) {
  document.getElementById(id).addEventListener('click', async () => {
    try { await fn(); } catch (e) { log('ERROR in', id, String(e && e.stack || e)); }
  });
}

log('Photoshop', app.version, '| UXP', require('uxp').host.version);

// ---------- A. Read text layers ----------
function walk(layers, path, out) {
  for (const l of layers) {
    const p = path ? path + ' / ' + l.name : l.name;
    if (l.kind === constants.LayerKind.GROUP) walk(l.layers, p, out);
    else if (l.kind === constants.LayerKind.TEXT) out.push({ layer: l, path: p });
  }
}

async function textViaBatchPlay(doc, layer) {
  const r = await action.batchPlay([{
    _obj: 'get',
    _target: [{ _property: 'textKey' }, { _ref: 'layer', _id: layer.id }, { _ref: 'document', _id: doc.id }]
  }], {});
  return r[0] && r[0].textKey ? r[0].textKey.textKey : '(no textKey: ' + JSON.stringify(r[0]).slice(0, 200) + ')';
}

on('read', async () => {
  const doc = app.activeDocument;
  if (!doc) { log('A: no document open'); return; }
  const histBefore = doc.historyStates.length;
  const savedBefore = doc.saved;
  const found = [];
  walk(doc.layers, '', found);
  log(`A: ${found.length} text layer(s) in "${doc.name}"`);
  for (const { layer, path } of found) {
    let viaDom;
    try { viaDom = layer.textItem.contents; } catch (e) { viaDom = '(textItem failed: ' + e + ')'; }
    const viaBp = await textViaBatchPlay(doc, layer);
    log(`  - ${path} | visible=${layer.visible} | id=${layer.id}`);
    log(`    DOM:       ${JSON.stringify(viaDom)}`);
    log(`    batchPlay: ${JSON.stringify(viaBp)}`);
  }
  log(`A: history states ${histBefore} -> ${doc.historyStates.length}; saved ${savedBefore} -> ${doc.saved}`);
});

// ---------- B. Events ----------
const EVENTS = ['set', 'make', 'delete', 'select', 'open', 'close', 'hide', 'show', 'move',
  'duplicate', 'paste', 'undoEvent', 'redoEvent', 'historyStateChanged', 'checkSpelling',
  'save', 'newDocument', 'placedLayerEditContents'];
let listening = null;
function handler(event, descriptor) {
  log('B: event', event, JSON.stringify(descriptor).slice(0, 400));
}
async function stop() {
  if (listening) { await action.removeNotificationListener(listening, handler); log('B: stopped'); }
  listening = null;
}
on('listen', async () => { await stop(); listening = EVENTS; await action.addNotificationListener(EVENTS, handler); log('B: listening to', EVENTS.join(',')); });
on('listenAll', async () => { await stop(); listening = ['all']; await action.addNotificationListener(['all'], handler); log('B: listening to ALL'); });
on('stop', stop);

// ---------- C. Check Spelling ----------
let spellCmd = null;
on('find', async () => {
  log('C: scanning menu command ids 1..65000 for "Spelling" (takes a while)...');
  for (let id = 1; id <= 65000; id++) {
    let title = '';
    try { title = await core.getMenuCommandTitle({ commandID: id }); } catch (e) { /* not a command */ }
    if (title && /spell/i.test(title)) { log(`C: found id ${id}: "${title}"`); if (!spellCmd) spellCmd = id; }
    if (id % 5000 === 0) log(`C: ...${id}`);
  }
  log('C: scan done. Using', spellCmd);
});

on('menu', async () => {
  if (!spellCmd) { log('C: press "Find menu command" first'); return; }
  log('C: performMenuCommand', spellCmd, '- calling');
  const r = await core.performMenuCommand({ commandID: spellCmd });
  log('C: performMenuCommand returned', r, '(was the dialog still open at this moment?)');
});

on('bp', async () => {
  log('C: batchPlay checkSpelling - calling');
  await core.executeAsModal(async () => {
    const r = await action.batchPlay([{ _obj: 'checkSpelling', _options: { dialogOptions: 'display' } }], {});
    log('C: batchPlay returned', r);
  }, { commandName: 'Check Spelling (spike)', interactive: true });
  log('C: executeAsModal finished (was the dialog still open at this moment?)');
});

// ---------- Log ----------
on('copy', async () => { await navigator.clipboard.setContent({ 'text/plain': logText }); log('Log copied'); });
on('clear', async () => { logText = ''; logEl.textContent = ''; });

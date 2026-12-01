// THROWAWAY SPIKE for ticket 01. Talks to CEP directly (window.__adobe_cep__),
// the same calls Adobe's CSInterface.js makes.
var cep = window.__adobe_cep__;
var logEl = document.getElementById('log');

function log() {
  var t = new Date().toISOString().slice(11, 23);
  logEl.value += '[' + t + '] ' + Array.prototype.join.call(arguments, ' ') + '\n';
  logEl.scrollTop = logEl.scrollHeight;
}
function host(code) {
  return new Promise(function (resolve) { cep.evalScript(code, resolve); });
}
function on(id, fn) {
  document.getElementById(id).addEventListener('click', function () {
    Promise.resolve().then(fn).catch(function (e) { log('ERROR in', id, String(e && e.stack || e)); });
  });
}

var env = JSON.parse(cep.getHostEnvironment());
var extId = cep.getExtensionId();
log('Host', env.appName, env.appVersion, '| extension', extId, '| loaded from', location.href);
host('SCS.VERSION').then(function (v) { log('Spike version: ' + v); });

// ---------- A ----------
on('read', function () {
  return host('SCS.readLayers()').then(function (r) {
    var d;
    try { d = JSON.parse(r); } catch (e) { log('A: could not parse:', r); return; }
    if (d.error) { log('A: ERROR', d.error); return; }
    if (!d.doc) { log('A: no document open'); return; }
    log('A: ' + d.layers.length + ' text layer(s) in "' + d.doc + '" in ' + d.ms + ' ms');
    d.layers.forEach(function (l) {
      log('  - ' + l.path + ' | visible=' + l.visible + ' | id=' + l.id + ' | text=' + JSON.stringify(l.text));
    });
    log('A: history ' + d.historyBefore + ' -> ' + d.historyAfter + '; saved ' + d.savedBefore + ' -> ' + d.savedAfter);
  });
});

// ---------- B ----------
var EVENTS = ['set', 'make', 'delete', 'select', 'open', 'close', 'save', 'hide', 'show',
  'duplicate', 'paste', 'move', 'checkSpelling', 'historyStateChanged'];
var registered = null;
var callbackType = 'com.adobe.PhotoshopJSONCallback' + extId;

function onPsEvent(e) {
  var s = typeof e.data === 'string' ? e.data : JSON.stringify(e.data);
  if (s.indexOf('ver1,') === 0) s = s.slice(5);
  var id = null;
  try { id = JSON.parse(s).eventID; } catch (err) { /* keep raw */ }
  host('SCS.eventName(' + JSON.stringify(String(id)) + ')').then(function (name) {
    log('B: event ' + name + ' (' + id + ') ' + s.slice(0, 400));
  });
}
function psEvent(type, data) {
  cep.dispatchEvent({ type: type, scope: 'APPLICATION', appId: env.appName, extensionId: extId, data: data });
}
on('listen', function () {
  if (registered) { log('B: already listening'); return; }
  return host('SCS.typeIds(' + JSON.stringify(EVENTS.join(',')) + ')').then(function (ids) {
    registered = ids;
    cep.addEventListener(callbackType, onPsEvent);
    psEvent('com.adobe.PhotoshopRegisterEvent', ids);
    log('B: listening to ' + EVENTS.join(', '));
  });
});
on('stop', function () {
  if (!registered) return;
  psEvent('com.adobe.PhotoshopUnRegisterEvent', registered);
  cep.removeEventListener(callbackType, onPsEvent);
  registered = null;
  log('B: stopped');
});

// ---------- C ----------
['all', 'plain'].forEach(function (way) {
  on(way, function () {
    log('C: ' + way + ' - calling');
    return host('SCS.openCheckSpelling(' + JSON.stringify(way) + ')').then(function (r) { log('C: ' + r); });
  });
});

// ---------- Log ----------
on('save', function () {
  return host('SCS.writeLog(' + JSON.stringify(logEl.value) + ')').then(function (p) { log('Log saved to ' + p); });
});
on('copy', function () { logEl.select(); document.execCommand('copy'); log('Log copied'); });
on('clear', function () { logEl.value = ''; });

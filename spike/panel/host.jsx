// THROWAWAY SPIKE for ticket 01. ExtendScript (ES3): no JSON, no Array.map.
// Loaded by the panel (manifest ScriptPath) and by RunLiveTest.jsx.
var SCS = SCS || {};
SCS.VERSION = 'spike-3 (spellCheck event)';

SCS.q = function (s) {
    return '"' + String(s)
        .replace(/\\/g, '\\\\').replace(/"/g, '\\"')
        .replace(/\r/g, '\\r').replace(/\n/g, '\\n').replace(/\t/g, '\\t')
        .replace(/[\x00-\x1f]/g, function (c) {
            return '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4);
        }) + '"';
};

SCS.walk = function (layers, path, out) {
    for (var i = 0; i < layers.length; i++) {
        var l = layers[i];
        if (l.typename === 'LayerSet') {
            SCS.walk(l.layers, path + l.name + ' / ', out);
        } else if (l.kind === LayerKind.TEXT) {
            var text, id;
            try { text = l.textItem.contents; } catch (e) { text = '(error: ' + e + ')'; }
            try { id = l.id; } catch (e2) { id = -1; }
            out.push('{"name":' + SCS.q(l.name) + ',"path":' + SCS.q(path + l.name) +
                ',"visible":' + (l.visible ? 'true' : 'false') + ',"id":' + id +
                ',"text":' + SCS.q(text) + '}');
        }
    }
};

// Returns a JSON string: the text layers of the active document, and whether
// reading them changed the history or the saved state.
SCS.readLayers = function () {
    try {
        if (app.documents.length === 0) return '{"doc":null}';
        var doc = app.activeDocument;
        var t0 = new Date().getTime();
        var histBefore = doc.historyStates.length, savedBefore = doc.saved;
        var out = [];
        SCS.walk(doc.layers, '', out);
        return '{"doc":' + SCS.q(doc.name) + ',"layers":[' + out.join(',') + ']' +
            ',"historyBefore":' + histBefore + ',"historyAfter":' + doc.historyStates.length +
            ',"savedBefore":' + savedBefore + ',"savedAfter":' + doc.saved +
            ',"ms":' + (new Date().getTime() - t0) + '}';
    } catch (e) {
        return '{"error":' + SCS.q(e + ' (line ' + e.line + ')') + '}';
    }
};

// "set,make" -> "1936028772,1298866208"
SCS.typeIds = function (names) {
    var list = String(names).split(','), ids = [];
    for (var i = 0; i < list.length; i++) ids.push(stringIDToTypeID(list[i]));
    return ids.join(',');
};

SCS.eventName = function (id) {
    try { return typeIDToStringID(Number(id)) || typeIDToCharID(Number(id)); } catch (e) { return '?'; }
};

// Edit > Check Spelling is the Action Manager event "spellCheck" (per an Adobe
// community post recorded with ScriptingListener; "checkSpelling" as a menu item
// does not exist). way "all": with checkAll = true; way "plain": no options.
// The elapsed time shows whether the call waited until the dialog was closed.
SCS.openCheckSpelling = function (way) {
    var t0 = new Date().getTime();
    try {
        var desc = new ActionDescriptor();
        if (way === 'all') desc.putBoolean(stringIDToTypeID('checkAll'), true);
        executeAction(stringIDToTypeID('spellCheck'), desc, DialogModes.ALL);
    } catch (e) {
        return way + ': ERROR ' + e + ' after ' + (new Date().getTime() - t0) + ' ms';
    }
    return way + ': returned after ' + (new Date().getTime() - t0) + ' ms';
};

SCS.writeLog = function (text) {
    var dir = Folder(Folder.myDocuments + '/SpellCheckSpike');
    if (!dir.exists) dir.create();
    var f = File(dir + '/panel-log.txt');
    f.encoding = 'UTF-8';
    f.open('w');
    f.write(text);
    f.close();
    return f.fsName;
};

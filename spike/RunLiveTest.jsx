// THROWAWAY SPIKE for ticket 01: run in Photoshop via File > Scripts > Browse.
// Builds its own test document, reads its text layers, optionally opens Check
// Spelling, closes the test document without saving and writes out/live-log.txt.
#target photoshop
(function () {
    var here = File($.fileName).parent;
    var log = [];
    function L(s) { log.push(s); }
    function check(name, ok, detail) { L((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' | ' + detail : '')); }

    var doc = null;
    var y = 60;
    var addText = function (container, name, text, visible) {
        var l = container.artLayers.add();
        l.kind = LayerKind.TEXT;
        l.textItem.contents = text;
        l.textItem.position = [UnitValue(40, 'px'), UnitValue(y, 'px')];
        y += 80;
        l.name = name;
        if (!visible) l.visible = false;
        return l;
    };

    try {
        $.evalFile(File(here + '/panel/host.jsx'));
        L('Spike version: ' + SCS.VERSION + ' | run from ' + File($.fileName).fsName);
        L('Photoshop ' + app.version + ' | ' + $.os + ' | ' + new Date());

        doc = app.documents.add(UnitValue(800, 'px'), UnitValue(600, 'px'), 72,
            'SpellCheck spike test', NewDocumentMode.RGB);
        addText(doc, 'Visible', 'Helo wrold', true);
        addText(doc, 'Hidden', 'Secrit text', false);
        addText(doc, 'Two lines', 'First line\rSecnd line', true);
        var outer = doc.layerSets.add(); outer.name = 'Outer group';
        var inner = outer.layerSets.add(); inner.name = 'Inner group';
        addText(inner, 'Grouped', 'Grouped txet', true);

        var raw = SCS.readLayers();
        L('readLayers: ' + raw);
        var d = eval('(' + raw + ')');
        if (d.error) throw new Error(d.error);
        var byName = {};
        for (var i = 0; i < d.layers.length; i++) byName[d.layers[i].name] = d.layers[i];
        check('finds all 4 text layers', d.layers.length === 4, d.layers.length + ' found');
        check('reads visible layer', byName.Visible && byName.Visible.text === 'Helo wrold');
        check('reads hidden layer', byName.Hidden && byName.Hidden.text === 'Secrit text' && byName.Hidden.visible === false);
        check('keeps paragraph break', byName['Two lines'] && byName['Two lines'].text === 'First line\rSecnd line',
            byName['Two lines'] ? SCS.q(byName['Two lines'].text) : 'missing');
        check('reads layer in nested group', byName.Grouped && byName.Grouped.path === 'Outer group / Inner group / Grouped',
            byName.Grouped ? byName.Grouped.path : 'missing');
        check('layers have ids', byName.Visible && byName.Visible.id > 0);
        check('reading adds no history state', d.historyBefore === d.historyAfter, d.historyBefore + ' -> ' + d.historyAfter);
        check('reading does not change saved state', d.savedBefore === d.savedAfter);
        L('read time: ' + d.ms + ' ms');

        if (confirm('Test C: open Photoshop\'s Check Spelling now?\n\n' +
                'It opens once. Close it with Done or Cancel; don\'t change any words.')) {
            // Let Photoshop finish closing this question first: calling Check Spelling
            // right after another dialog closed was refused in earlier runs.
            app.refresh();
            $.sleep(1000);
            L('C: ' + SCS.openCheckSpelling());
        } else {
            L('C: skipped');
        }
    } catch (e) {
        L('ERROR ' + e + (e.line ? ' (line ' + e.line + ')' : ''));
    }
    try { if (doc) doc.close(SaveOptions.DONOTSAVECHANGES); } catch (e2) { L('ERROR closing test document: ' + e2); }

    var outDir = Folder(here + '/out');
    if (!outDir.exists) outDir.create();
    var f = File(outDir + '/live-log.txt');
    f.encoding = 'UTF-8';
    f.open('w');
    f.write(log.join('\n'));
    f.close();
    alert('Spike test finished.\n\nSend this file:\n' + f.fsName);
})();

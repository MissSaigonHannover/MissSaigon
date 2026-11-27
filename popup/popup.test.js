// Self-check for popup.js (run: node popup/popup.test.js). No dependencies.
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const sandbox = { window: {}, document: { currentScript: null }, console, Intl, Date };
vm.runInNewContext(fs.readFileSync(__dirname + '/popup.js', 'utf8'), sandbox);
const K = sandbox.window.PopupKit;

// settings: German, English, Vietnamese yes/no, checkbox style, dates
let c = K.parse('# comment\nPopup: ja\nVon: 24.12.2026\nBis: 2026-12-26\nTitel: Ferien\nText:\nZu.\nText EN:\nClosed.');
assert.strictEqual(c.show, true); assert.strictEqual(c.from, '2026-12-24'); assert.strictEqual(c.until, '2026-12-26');
assert.strictEqual(c.title, 'Ferien'); assert.strictEqual(c.text, 'Zu.'); assert.strictEqual(c.textEn, 'Closed.');
assert.strictEqual(K.parse('Popup: không').show, false);
assert.strictEqual(K.parse('Popup: [x]\nTitel: a').show, true);
assert.strictEqual(K.parse('Popup: [ ]').show, false);
assert.strictEqual(K.parse('Popup: vielleicht').errors[0].code, 'yesno');
assert.strictEqual(K.parse('Popup: ja\nVon: 31.02.2026\nTitel: a').errors[0].code, 'date');
assert.strictEqual(K.parse('Popup: ja\nVon: 10.12.2026\nBis: 01.12.2026\nTitel: a').errors[0].code, 'order');
assert.strictEqual(K.parse('Popup: ja').errors[0].code, 'empty');
assert.strictEqual(K.parse('Titel: Achtung: zu').title, 'Achtung: zu');            // colon inside a value
assert.strictEqual(K.parse('Geschlossen: ja\nVon: 01.12.2026').closed, true);       // closure days
assert.strictEqual(K.parse('Geschlossen: ja\nTitel: a').warnings[0].code, 'closedNoDates');
assert.ok(K.message(K.parse('Popup: ?').errors[0], 'vi').includes('Popup'));

// status by date
assert.strictEqual(K.status(K.parse('Popup: nein\nTitel: a')), 'off');
assert.strictEqual(K.status(K.parse('Popup: ja\nVon: 01.01.2099\nTitel: a')), 'planned');
assert.strictEqual(K.status(K.parse('Popup: ja\nBis: 01.01.2000\nTitel: a')), 'ended');
assert.strictEqual(K.status(K.parse('Popup: ja\nTitel: a')), 'on');

// markup -> HTML, and nothing else gets through
const r = K.render;
assert.strictEqual(r('**fett** und <b>fett</b>'), '<p><strong>fett</strong> und <strong>fett</strong></p>');
assert.strictEqual(r('*kursiv* __u__'), '<p><em>kursiv</em> <u>u</u></p>');
assert.strictEqual(r('<rot>x</rot> <#b3191c>y</#>'), '<p><span class="pp-c-red">x</span> <span style="color:#b3191c">y</span></p>');
assert.strictEqual(r('a\nb\n\nc'), '<p>a<br>b</p><p>c</p>');
assert.strictEqual(r('- eins\n- zwei'), '<ul><li>eins</li><li>zwei</li></ul>');
assert.strictEqual(r('[Karte](https://x.de/?a=1&b=2)'), '<p><a href="https://x.de/?a=1&amp;b=2" target="_blank" rel="noopener">Karte</a></p>');
assert.strictEqual(r('[Anrufen](tel:+49511)'), '<p><a href="tel:+49511">Anrufen</a></p>');
const evil = r('<script>alert(1)</script><img src=x onerror=alert(1)>[x](javascript:alert(1))');
assert.ok(!/<(script|img)|href="javascript/i.test(evil), evil);   // only escaped text, no real tags
assert.ok(!/<img/i.test(r('<img src=x>')));
assert.ok(!/style=/.test(r('<#zzz>x</#>')));                                        // invalid colour is not applied
console.log('popup.js: all checks passed');

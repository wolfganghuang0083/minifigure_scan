// node tests/run-suite.js <suite>: one suite of tests/suites. All but 9 are bodies that share _head.js and _tail.js.
// The page must already be served at BASE (http://localhost:8766/ unless set); tests/run.sh does that by itself
const fs = require('fs'), path = require('path'), Module = require('module');
const dir = path.join(__dirname, 'suites'), name = process.argv[2] || '', file = path.join(dir, name + '.js');
if (!/^[A-Z0-9]+$/i.test(name) || !fs.existsSync(file)) { console.error('no such suite: ' + name); process.exit(2); }
const read = f => fs.readFileSync(path.join(dir, f), 'utf8'), m = new Module(file, module);
m.filename = file; m.paths = Module._nodeModulePaths(dir);
m._compile(name === '9' ? read('9.js') : read('_head.js') + read(name + '.js') + read('_tail.js'), file);

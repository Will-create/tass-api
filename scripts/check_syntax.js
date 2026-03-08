'use strict';

var fs = require('fs');
var path = require('path');
var child = require('child_process');

var roots = ['controllers', 'definitions', 'modules', 'resources'];
var files = [];

function walk(dir) {
    fs.readdirSync(dir).forEach(function(name) {
        var full = path.join(dir, name);
        var st = fs.statSync(full);
        if (st.isDirectory()) return walk(full);
        if (full.endsWith('.js')) files.push(full);
    });
}

roots.forEach(function(r) {
    if (fs.existsSync(r)) walk(r);
});

var failed = [];
files.forEach(function(file) {
    var out = child.spawnSync(process.execPath, ['-c', file], { stdio: 'pipe' });
    if (out.status !== 0) failed.push({ file: file, err: (out.stderr || '').toString() });
});

if (failed.length) {
    failed.forEach(function(f) {
        console.error('[syntax] failed:', f.file);
        if (f.err) console.error(f.err.trim());
    });
    process.exit(1);
}

console.log('[syntax] OK (' + files.length + ' files)');

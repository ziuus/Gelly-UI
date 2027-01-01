import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const core = join(root, 'packages', 'gelly-core');
const consumer = mkdtempSync(join(tmpdir(), 'gelly-ui-consumer-'));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const run = (command, args, cwd) => execFileSync(command, args, {
  cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
});

try {
  // Real archive, including the prepack hook; never use npm publish.
  const [archive] = JSON.parse(run(npm, ['pack', '--json', '--pack-destination', consumer], core));
  const paths = new Set(archive.files.map(({ path }) => path));
  assert(paths.has('dist/index.js'), 'archive must contain executable entrypoint');
  assert(paths.has('dist/index.d.ts'), 'archive must contain declarations');
  assert(![...paths].some(path => path.startsWith('src/')), 'archive must not contain TS source');

  writeFileSync(join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  run(npm, ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--package-lock=false',
    join(consumer, archive.filename), 'react@19.2.1', 'react-dom@19.2.1', '@types/react@19.1.8'], consumer);
  writeFileSync(join(consumer, 'smoke.mjs'), `
    import assert from 'node:assert/strict';
    import React from 'react';
    import { renderToString } from 'react-dom/server';
    import { GellyButton, GellyInput, GellyModal } from '@gelly-ui/core';
    const html = renderToString(React.createElement('main', null,
      React.createElement(GellyButton, null, 'Isolated Button'),
      React.createElement(GellyInput, {label: 'Isolated Input'}),
      React.createElement(GellyModal, {open: true, onClose() {}}, 'Isolated Modal')));
    assert.match(html, /<button[^>]*>Isolated Button/);
    assert.match(html, /Isolated Input/);
    assert.match(html, /Isolated Modal/);
    assert.equal(renderToString(React.createElement(GellyModal, {open:false, onClose() {}}, 'Hidden')), '');
  `);
  run(process.execPath, ['smoke.mjs'], consumer);
  writeFileSync(join(consumer, 'smoke.tsx'), `
    import { GellyButton, GellyInput } from '@gelly-ui/core';
    const view = <><GellyButton type="button">Click</GellyButton><GellyInput label="Name" /></>;
    // @ts-expect-error a button does not accept an arbitrary type
    const invalid = <GellyButton type="invalid">No</GellyButton>;
    void [view, invalid];
  `);
  run(process.execPath, [join(core, 'node_modules', 'typescript', 'bin', 'tsc'),
    '--noEmit', '--strict', '--skipLibCheck', '--module', 'NodeNext', '--moduleResolution', 'NodeNext',
    '--target', 'ES2020', '--jsx', 'react-jsx', 'smoke.tsx'], consumer);
  console.log('Package smoke passed: archive, isolated native ESM import, React SSR, and consumer types.');
} finally {
  rmSync(consumer, { recursive: true, force: true });
}

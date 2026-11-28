import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const server = await createServer({
  configFile: resolve(process.cwd(), 'vite.config.ts'),
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true },
  appType: 'custom',
});

try {
  const { default: App } = await server.ssrLoadModule('/src/App.tsx');
  const html = renderToString(React.createElement(App));
  const file = resolve(process.cwd(), 'dist/index.html');
  const shell = await readFile(file, 'utf8');
  await writeFile(file, shell.replace('<!--ssr-outlet-->', html));
  console.log('Prerendered landing page into dist/index.html');
} finally {
  await server.close();
}

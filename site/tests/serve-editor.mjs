import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(new URL('../package.json', import.meta.url));
const astroRequire = createRequire(require.resolve('astro/package.json'));
const { createServer } = await import(pathToFileURL(astroRequire.resolve('vite')).href);
const server = await createServer({
  root, configFile: false,
  esbuild: { jsx: 'automatic' },
  server: { host: '127.0.0.1', port: 4517, strictPort: true },
  resolve: { alias: {
    '@chirag127/oriz-shell/ui': fileURLToPath(new URL('../../../../../oriz-misc/subs/oriz-kit/packages/oriz-shell/dist/ui', import.meta.url)),
  } },
});
await server.listen();
server.printUrls();

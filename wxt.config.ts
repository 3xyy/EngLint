import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'wxt';
// @ts-expect-error plain .mjs script without type declarations
import { extensionIdFromPublicKey } from './scripts/extension-key.mjs';

const e2e = process.env.ENGLINT_E2E === '1';
// `wxt zip` makes the Chrome Web Store package: the store refuses a manifest with a `key` (it assigns the id
// itself), and it builds into its own folder so the unpacked install in .output keeps its pinned id.
const store = process.argv.includes('zip');

// One id per build, baked into the bundle and written to build-id.txt beside it: an unpacked install
// reloads itself when the file no longer matches (src/background/dev-reload.ts). The e2e build never does.
const buildId = e2e ? 'e2e' : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// A fixed public key pins the extension ID (same for .output and .output-e2e).
// Generate once with `node scripts/extension-key.mjs --generate`.
if (!existsSync('extension-key.pub.txt')) {
  throw new Error('extension-key.pub.txt is missing. Run: node scripts/extension-key.mjs --generate');
}
const publicKey = readFileSync('extension-key.pub.txt', 'utf8').trim();
// The store assigns its own id, which the Docs script hands to Docs (src/entrypoints/gdocs-main.content.ts):
// once the item exists, put that id in store-extension-id.txt so the store package bakes in the right one.
const storeId = existsSync('store-extension-id.txt') ? readFileSync('store-extension-id.txt', 'utf8').trim() : '';
if (store && !/^[a-p]{32}$/.test(storeId)) {
  console.warn('store-extension-id.txt is missing or invalid: the store package bakes in the development id.');
}
const extensionId = store && /^[a-p]{32}$/.test(storeId) ? storeId : extensionIdFromPublicKey(publicKey);

const DOCS_MATCH = 'https://docs.google.com/document/*';
const DOCS_ORIGIN = 'https://docs.google.com/*';
/** e2e only: the fake Docs pages served by the e2e harness (tests/e2e/pages/document/). */
const E2E_DOCS_MATCH = 'http://127.0.0.1/document/*';
const E2E_DOCS_ORIGIN = 'http://127.0.0.1/*';

export default defineConfig({
  srcDir: 'src',
  // The e2e build (mock API base URL, 127.0.0.1 permission) never lands in .output, which the owner loads.
  outDir: e2e ? '.output-e2e' : store ? '.output-store' : '.output',
  zip: { artifactTemplate: 'englint-{{version}}-chrome-web-store.zip' },
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    // The Harper worker imports harper.js for its LocalLinter; nothing uses its WorkerLinter, whose inline worker
    // source (about 110 kB, kept only by a top-level `new Blob`) would otherwise ship inside the worker.
    worker: { rollupOptions: { treeshake: { manualPureFunctions: ['Blob'] } } },
    define: {
      'import.meta.env.WXT_EXTENSION_ID': JSON.stringify(extensionId),
      // e2e only: the field layers' shadow roots are open, so Playwright's locators reach the underlines.
      'import.meta.env.ENGLINT_E2E': JSON.stringify(e2e),
      'import.meta.env.ENGLINT_BUILD_ID': JSON.stringify(buildId),
      'import.meta.env.ENGLINT_STORE': JSON.stringify(store),
    },
  }),
  hooks: {
    // e2e builds run both Docs scripts on the fake Docs page too (with the Docs overlay's stylesheet),
    // and keep the generic script off it, as on docs.google.com.
    'build:done': async (wxt) => {
      if (!e2e && !store) writeFileSync(join(wxt.config.outDir, 'build-id.txt'), buildId);
    },
    'build:manifestGenerated': (_wxt, manifest) => {
      if (!e2e) return;
      for (const script of manifest.content_scripts ?? []) {
        if (script.matches?.includes(DOCS_MATCH)) script.matches.push(E2E_DOCS_MATCH);
        else if (script.matches?.includes('<all_urls>')) {
          script.exclude_matches = [...(script.exclude_matches ?? []), E2E_DOCS_MATCH];
        }
      }
      for (const entry of manifest.web_accessible_resources ?? []) {
        if (typeof entry !== 'string' && entry.matches?.includes(DOCS_ORIGIN)) entry.matches.push(E2E_DOCS_ORIGIN);
      }
    },
  },
  manifest: {
    name: 'EngLint',
    description: 'Grammar and style checks as you type, with rewrites, chat and essay review. Runs on your own Claude or OpenAI-compatible API key.',
    homepage_url: 'https://github.com/3xyy/EngLint',
    ...(store ? {} : { key: publicKey }),
    // Rendered from design/icon/*.svg by scripts/render-icons.mjs; Chrome also uses these for the toolbar button.
    icons: { 16: 'icon/16.png', 32: 'icon/32.png', 48: 'icon/48.png', 128: 'icon/128.png' },
    // offscreen: the local Harper checker's document (src/entrypoints/offscreen), whose WebAssembly needs
    // 'wasm-unsafe-eval' on extension pages.
    // alarms: only the unpacked install's self-reload (src/background/dev-reload.ts), left out of the store package.
    permissions: ['storage', 'sidePanel', 'activeTab', ...(store ? [] : ['alarms']), 'contextMenus', 'offscreen'],
    content_security_policy: { extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self';" },
    // The tools on the selection (src/background/menus.ts): the popover in a field, otherwise the side panel.
    commands: {
      'englint-tools': {
        suggested_key: { default: 'Ctrl+Shift+E', mac: 'MacCtrl+Shift+E' },
        description: 'Rewrite or find synonyms for the selected text',
      },
    },
    // Asked for when the writer saves another provider's address (the Options page), never at install.
    optional_host_permissions: ['https://*/*', 'http://localhost/*', 'http://127.0.0.1/*'],
    host_permissions: [
      'https://api.anthropic.com/*',
      ...(e2e ? ['http://127.0.0.1/*'] : []),
    ],
  },
});

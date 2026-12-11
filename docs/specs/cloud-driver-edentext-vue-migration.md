# Cloud Driver EdenText Vue migration

中文版本：[cloud-driver-edentext-vue-migration.zh-CN.md](cloud-driver-edentext-vue-migration.zh-CN.md)

**Status:** The Vue wrapper and language-filtered demo are implemented on a clean upstream-based worktree. The root Svelte check, production build, demo production build, and Vue package dry-run pass. Browser interaction and Cloud Driver integration checks remain pending; the Cloud Driver application has not been changed in this sync.
**Updated:** 2026-12-11

## Branch layout

| Branch | Purpose | State in this sync |
|---|---|---|
| `upstream-main` | Exact mirror of `stffnb/edentext:main` | Updated to `708deb21e72318d1f244db14edf03f8f99bce87c` |
| `vue-component` | Independently maintained Vue integration | At `7d6c45a0`; based on `708deb21`, 1 commit ahead and 0 behind |
| `vue-component-archive-20261211` | Previous Vue branch snapshot | Preserved at the old `7cf36155` tip |
| `main`, `main-new`, `foryly` | Historical and existing work | Left unchanged |

The old local working tree remains intact on `vue-component-legacy-20261211` with its pre-existing uncommitted changes. The integration worktree is `work/vue-component-upstream-20261211`; the new local `vue-component` tracks the fork branch.

## Integration architecture

The editor runs as a separately served app inside an iframe. The Vue package is a small host wrapper over `@edentext/embed`; it does not bundle editor JavaScript, fonts, dictionaries, thesauri, or grammar WASM.

The host app serves the editor using `@edentext/app`. In Vite, select only English US and UK spell-check data:

```js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import edentext from '@edentext/app/vite';

export default defineConfig({
  plugins: [vue(), edentext({ languages: ['en', 'en-GB'], origins: ['self'] })],
});
```

`languages` filters Hunspell dictionaries and thesauri, not UI translations, fonts, or the editor's other runtime assets. Chinese has no bundled Hunspell dictionary in EdenText. The Vue wrapper defaults new documents to `zh-CN`, and the Vue branch passes that through the additive `documentLanguage` embed setting. A loaded document's own language takes precedence. The explicit setting requires an editor app built from this fork branch; the public upstream `@edentext/app` release does not contain the fork-only app change.

## Vue host API

`packages/edentext-vue` provides a Vue 3 component and typed commands for opening/replacing a host-selected file, creating a blank document, exporting a `File` or bytes, setting the author and UI/document language, tracking dirty state, and handling host save requests. The host owns file selection, upload and persistence. It calls `markSaved()` only after persistence succeeds. The editor keeps EdenText attribution and license notices in the served app.

The standalone demo is at `examples/edentext-vue-demo`. It builds the app from this checkout, filters language assets to `en` and `en-GB`, opens a local DOCX, and downloads the exported bytes to stand in for a host upload.

## Local packaging

The app and helper are produced from the same source revision:

```powershell
# Repository root
npm install
npm run build
node scripts/pack-npm.mjs

# Vue demo
cd examples/edentext-vue-demo
npm install
npm run build
```

The demo uses local `dist-npm/app` and `packages/edentext-vue` dependencies. This validates the app build from the fork without publishing `@edentext/app` or `edentext-vue` first. For another host, use the published `@edentext/app` for size-filtered assets if its upstream behavior is sufficient; use a separately built app from `vue-component` when the explicit `documentLanguage` extension is required.

## Synchronizing later

```bash
git fetch upstream --prune
git switch upstream-main
git merge --ff-only upstream/main
git push jiuyuehe upstream-main

git switch vue-component
git rebase upstream/main
# Resolve conflicts, build and inspect the tarball before updating the fork.
git push --force-with-lease jiuyuehe vue-component
```

The mirror contains no fork commits. The Vue branch may be rebased because it is independently maintained; use `--force-with-lease` after verifying the remote ref. Do not force-update the mirror. Rebuild and recheck the demo after each upstream sync.

## Verification

Completed for this update:

- `npm run check`: 0 errors and 0 warnings.
- `npm run build`: passed. Upstream still reports its existing large-chunk and ineffective dynamic-import warnings.
- `node scripts/pack-npm.mjs`: produced local `@edentext/app`/`@edentext/embed` packages from this fork build.
- Vue demo `npm install` and `npm run build`: passed after installing local `file:` packages with `install-links=true`.
- `npm pack ./packages/edentext-vue --dry-run --json`: 4,823 bytes compressed, 12,383 bytes unpacked, 6 package files.
- The demo output contains only `en` and `en-GB` dictionary directories and the shared `en` thesaurus directory. Its filtered `/edentext/` editor assets total 44,099,426 bytes; the Vue host bundle itself is about 71 kB before gzip.
- `git diff --check` and JavaScript syntax checks passed.

No test suite or browser interaction run is claimed for this sync. Before Cloud Driver rollout, check its existing download, version/create upload, permissions, retry, rapid file-switch and standalone-window flows, plus runtime asset requests and DOCX import/export.

## License

The Vue wrapper and embed helper are MIT. The separately served editor remains AGPL-3.0-only with attribution requirements. Resolve the license for the intended SaaS deployment and preserve the editor's shipped license, notices, logo and “Powered by EdenText” attribution.

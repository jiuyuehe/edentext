# edentext-vue

A lightweight Vue 3 component that hosts EdenText through the official iframe
embedding helper. The package contains no editor bundles, fonts, dictionaries or
grammar-checking WASM.

## Install

```sh
npm install vue edentext-vue @edentext/app
```

`edentext-vue` installs `@edentext/embed` as its small runtime dependency. Serve
the editor app from your own site and keep only the spell-check languages your
users need.

### Vite

```js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import edentext from '@edentext/app/vite';

export default defineConfig({
  plugins: [
    vue(),
    edentext({
      languages: ['en', 'en-GB'],
      origins: ['self', 'https://cloud.example.com'],
    }),
  ],
});
```

The editor is served under `/edentext/`. For another path, set `base` in the
plugin and pass the same path as `editor-url` to the component.

For a non-Vite static build, copy the editor during the host's build:

```sh
npx edentext-copy public/edentext --languages en,en-GB --origins self,https://cloud.example.com
```

The app package has no Chinese Hunspell dictionary. Use `document-language="zh-CN"`
to retain the document's Simplified Chinese metadata; the editor won't download a
Chinese dictionary. `en` also serves the shared English thesaurus, and `en-GB`
selects British English spelling.

## Vue component

```vue
<script setup>
import { ref } from 'vue';
import { EdentextEditor } from 'edentext-vue';
import 'edentext-vue/style.css';

const editorApi = ref(null);

function onReady(api) {
  editorApi.value = api;
}

async function saveToCloudDrive() {
  const bytes = await editorApi.value?.exportDocumentBytes('docx');
  if (!bytes) return;
  await uploadNewVersion(bytes);
  await editorApi.value?.markSaved();
}
</script>

<template>
  <div class="editor-host">
    <EdentextEditor
      editor-url="/edentext/"
      locale="zh-Hans"
      document-language="zh-CN"
      author="Current User"
      :ai="false"
      @ready="onReady"
      @save-request="saveToCloudDrive"
    />
  </div>
</template>

<style>
.editor-host { height: 80vh; }
</style>
```

The `ready` event supplies the command API. `replaceDocument(file, file.name)` opens
a host-selected file without a replacement prompt; `exportDocumentBytes('docx')`
returns bytes without starting a browser download. The `save-request` event is sent
when the reader presses Save or Ctrl/Cmd+S. Upload the bytes, then call `markSaved()`
only after the host confirms persistence. The component disables the AI assistant
by default and emits `dirty`, `warning`, `template` and `error` events.

`document-language` is an additive extension in the `vue-component` branch. A
self-hosted editor build produced from that branch applies it to new documents; a
document that declares its own language keeps that language when loaded. The public
upstream `@edentext/app` release does not include this fork-only extension yet, so
use the app build from this branch when the explicit document language is required.

## API

The exposed `EdentextEditorApi` supports `newDocument`, `openDocument`,
`replaceDocument`, `save`, `saveAs`, `exportDocument`, `exportDocumentBytes`,
`markSaved`, `setAuthor`, `setUiLocale`, `setDocumentLanguage`, `getDirtyState`,
`focus` and `destroy`. It does not open the iframe's file picker: the host owns
file selection and persistence.

The Vue wrapper is MIT licensed. The separately served editor remains AGPL-3.0-only
with EdenText's attribution requirements; leave the app's license files, logo and
“Powered by EdenText” notice in place.

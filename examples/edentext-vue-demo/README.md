# EdenText Vue demo

This demo uses the Vue host component and the self-hosted iframe app. Its Vite
plugin copies only the English US and UK spelling dictionaries into the client
build. Chinese is a supported document language but has no bundled Hunspell
dictionary.

Build the app package from the repository root, then install and run the demo:

```sh
npm install
npm run build
node scripts/pack-npm.mjs
cd examples/edentext-vue-demo
npm install
npm run dev
```

The demo sets npm's `install-links=true` so its local `file:` packages are installed
with their declared dependencies, matching how a registry install resolves them.

The demo can open a local DOCX, replace it without a confirmation prompt, create a
blank document, and export DOCX bytes on the host save request. It downloads the
result to stand in for a Cloud Driver upload. A production host should upload those
bytes and call `markSaved()` after the upload succeeds.

# Cloud Driver EdenText Vue 迁移说明

English: [cloud-driver-edentext-vue-migration.md](cloud-driver-edentext-vue-migration.md)

**状态：** Vue 包装组件和按语言裁剪资源的 demo 已在基于最新上游的独立工作区实现。根目录 Svelte 检查、生产构建、demo 生产构建和 Vue 包 dry-run 均通过。浏览器交互和 Cloud Driver 集成检查仍待完成；本次同步尚未修改 Cloud Driver 应用。
**更新日期：** 2026-12-11

## 分支结构

| 分支 | 用途 | 本次状态 |
|---|---|---|
| `upstream-main` | 与 `stffnb/edentext:main` 完全一致的镜像 | 已更新到 `708deb21e72318d1f244db14edf03f8f99bce87c` |
| `vue-component` | 独立维护 Vue 集成 | 位于 `7d6c45a0`；基于 `708deb21`，领先 1 个提交、落后 0 个 |
| `vue-component-archive-20261211` | 旧 Vue 分支快照 | 保留在原来的 `7cf36155` 提交 |
| `main`、`main-new`、`foryly` | 历史分支和现有工作 | 保持不变 |

旧本地工作区及其已有未提交修改仍然保留在 `vue-component-legacy-20261211`。集成工作区位于 `work/vue-component-upstream-20261211`；新的本地 `vue-component` 跟踪 fork 上的 Vue 分支。

## 集成结构

编辑器作为独立静态应用运行在 iframe 中。Vue 包是基于 `@edentext/embed` 的轻量宿主组件，不打包编辑器 JavaScript、字体、词典、同义词库或语法检查 WASM。

宿主使用 `@edentext/app` 提供编辑器资源。Vite 配置只保留英式和美式英语拼写数据：

```js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import edentext from '@edentext/app/vite';

export default defineConfig({
  plugins: [vue(), edentext({ languages: ['en', 'en-GB'], origins: ['self'] })],
});
```

`languages` 过滤的是 Hunspell 词典和同义词库，不会过滤界面翻译、字体或编辑器其他运行资源。EdenText 当前没有中文 Hunspell 词典。Vue 组件将新文档默认语言设为 `zh-CN`，并通过 Vue 分支新增的 `documentLanguage` 嵌入参数传给编辑器；打开已有文件时，以文件自身的语言设置为准。显式设置该选项要求编辑器静态应用由本 fork 分支构建；上游公开版 `@edentext/app` 尚未包含这项 fork 专属改动。

## Vue 宿主 API

`packages/edentext-vue` 提供 Vue 3 组件和带类型的宿主命令：打开或替换宿主选择的文件、新建空白文档、导出 `File` 或字节、设置作者及界面/文档语言、读取脏状态，以及处理宿主保存请求。宿主负责文件选择、上传和持久化；只有持久化成功后才调用 `markSaved()`。编辑器静态应用继续保留 EdenText 的署名和许可证说明。

独立 demo 位于 `examples/edentext-vue-demo`。它从当前 checkout 构建编辑器应用，仅保留 `en` 和 `en-GB` 语言资源，可以打开本地 DOCX；导出时下载字节，用于模拟宿主上传。

## 本地构建和打包

应用和宿主帮助包由同一份源码生成：

```powershell
# 仓库根目录
npm install
npm run build
node scripts/pack-npm.mjs

# Vue demo
cd examples/edentext-vue-demo
npm install
npm run build
```

Demo 使用本地 `dist-npm/app` 和 `packages/edentext-vue` 依赖，无需先发布 `@edentext/app` 或 `edentext-vue`。其他宿主若不需要 fork 新增的 `documentLanguage` 行为，可用 npm 上游版 `@edentext/app` 并启用语言裁剪；需要显式控制新文档语言时，应另行提供由 `vue-component` 构建的 app。

## 后续同步

```bash
git fetch upstream --prune
git switch upstream-main
git merge --ff-only upstream/main
git push jiuyuehe upstream-main

git switch vue-component
git rebase upstream/main
# 解决冲突、构建并检查 tarball 后，再更新 fork。
git push --force-with-lease jiuyuehe vue-component
```

镜像分支不包含 fork 自有提交。Vue 分支可独立 rebase；确认远端引用后使用 `--force-with-lease` 更新。不要强制更新镜像分支。每次同步上游后都应重新构建和检查 demo。

## 验证状态

本次已完成：

- `npm run check`：0 个错误、0 个警告。
- `npm run build`：通过。上游构建仍有原有的大体积分块和动态导入提示。
- `node scripts/pack-npm.mjs`：已从本 fork 构建生成本地 `@edentext/app` 和 `@edentext/embed` 包。
- Vue demo 的 `npm install` 和 `npm run build`：通过；为让本地 `file:` 包按常规包安装其依赖，demo 设置了 `install-links=true`。
- `npm pack ./packages/edentext-vue --dry-run --json`：压缩包 4,823 bytes，解包 12,383 bytes，共 6 个文件。
- demo 输出仅含 `en` 和 `en-GB` 两个词典目录，以及共享的 `en` 同义词库目录。裁剪后的 `/edentext/` 编辑器静态资源共 44,099,426 bytes；Vue 宿主 bundle 约 71 kB（gzip 前）。
- `git diff --check` 和 JavaScript 语法检查通过。

本轮没有运行完整测试套件或浏览器交互检查。接入 Cloud Driver 前，仍需检查既有的文件下载、新建/版本上传、动态权限、重试、快速切换和独立窗口流程，并确认运行时资源请求及 DOCX 导入导出。

## 授权

Vue 宿主组件和 embed 帮助包采用 MIT 许可证；单独提供的编辑器仍为 `AGPL-3.0-only`，并带有署名要求。用于 SaaS 前需解决相应授权问题，并保留应用随附的许可证、声明、Logo 和 “Powered by EdenText” 标识。

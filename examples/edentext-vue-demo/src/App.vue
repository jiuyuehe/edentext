<script setup>
import { ref } from 'vue';
import { EdentextEditor } from 'edentext-vue';
import 'edentext-vue/style.css';

const editor = ref(null);
const picker = ref(null);
const dirty = ref(false);
const message = ref('请打开 DOCX，或新建空白文档。');

function onReady(api) {
  editor.value = api;
  message.value = '编辑器已就绪';
}

async function openFile(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file || !editor.value) return;
  try {
    const opened = await editor.value.replaceDocument(file, file.name);
    message.value = opened ? `已打开 ${file.name}` : '文件打开已取消';
  } catch (error) {
    message.value = error instanceof Error ? error.message : String(error);
  }
}

async function newDocument() {
  try {
    await editor.value?.newDocument('draft.docx');
    message.value = '已新建文档';
  } catch (error) {
    message.value = error instanceof Error ? error.message : String(error);
  }
}

async function saveDocx() {
  if (!editor.value) return;
  try {
    const bytes = await editor.value.exportDocumentBytes('docx');
    const file = new File([bytes], 'draft.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(link.href);
    await editor.value.markSaved();
    message.value = 'DOCX 已导出';
  } catch (error) {
    message.value = error instanceof Error ? error.message : String(error);
  }
}
</script>

<template>
  <div class="demo">
    <header class="demo-toolbar">
      <strong>EdenText Vue</strong>
      <button type="button" @click="picker?.click()">打开 DOCX</button>
      <input ref="picker" class="file-picker" type="file" accept=".docx,.odt" @change="openFile" />
      <button type="button" @click="newDocument">新建</button>
      <button type="button" :disabled="!dirty" @click="saveDocx">导出 DOCX</button>
      <span class="save-state">{{ dirty ? '有未保存的更改' : '已保存' }}</span>
      <span class="message">{{ message }}</span>
    </header>

    <main class="editor-area">
      <EdentextEditor
        editor-url="/edentext/"
        locale="zh-Hans"
        document-language="zh-CN"
        author="Vue demo"
        :ai="false"
        initial-new-document
        @ready="onReady"
        @dirty="dirty = $event"
        @save-request="saveDocx"
        @error="message = $event.message"
        @warning="message = `导入提示：${$event.join('；')}`"
      />
    </main>
  </div>
</template>

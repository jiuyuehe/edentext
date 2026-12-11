import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { EdenTextFrame } from '@edentext/embed';

const errorOf = (error) => error instanceof Error ? error : new Error(String(error));

function frameOptions(props) {
  const settings = {
    user: props.author ?? props.user,
    locale: props.locale,
    documentLanguage: props.documentLanguage,
    name: props.name,
    theme: props.theme,
    chrome: props.chrome,
    accent: props.accent,
    ai: props.ai,
    dictation: props.dictation,
    grammar: props.grammar,
    templates: props.templates,
  };
  for (const key of Object.keys(settings)) if (settings[key] === undefined) delete settings[key];
  const url = props.editorUrl ?? props.assetBaseUrl ?? props.url;
  return url ? { url, ...settings } : settings;
}

export const EdentextEditor = defineComponent({
  name: 'EdentextEditor',
  inheritAttrs: false,
  props: {
    editorUrl: { type: String, default: undefined },
    assetBaseUrl: { type: String, default: undefined },
    url: { type: String, default: undefined },
    user: { type: String, default: undefined },
    author: { type: String, default: undefined },
    locale: { type: String, default: 'zh-Hans' },
    documentLanguage: { type: String, default: 'zh-CN' },
    name: { type: String, default: undefined },
    theme: { type: String, default: undefined },
    chrome: { type: String, default: undefined },
    accent: { type: String, default: undefined },
    ai: { type: [Boolean, Object], default: false },
    dictation: { type: [Boolean, Object], default: undefined },
    grammar: { type: Object, default: undefined },
    templates: { type: [Boolean, Object], default: undefined },
    initialNewDocument: { type: Boolean, default: false },
  },
  emits: ['ready', 'error', 'saveRequest', 'dirty', 'warning', 'template'],
  setup(props, { attrs, emit, expose }) {
    const host = ref(null);
    let frame = null;
    let subscriptions = [];
    let dirty = false;

    const requireFrame = () => {
      if (!frame) throw new Error('EdenText is not ready');
      return frame;
    };

    function destroy() {
      for (const unsubscribe of subscriptions) unsubscribe();
      subscriptions = [];
      frame?.destroy();
      frame = null;
    }

    const api = {
      newDocument: (name) => requireFrame().newDocument(name),
      openDocument: (source, name) => requireFrame().load(source, name),
      replaceDocument: (source, name) => requireFrame().load(source, name),
      save: (format = 'docx') => requireFrame().export(format),
      saveAs: (format) => requireFrame().export(format),
      exportDocument: (format) => requireFrame().export(format),
      exportDocumentBytes: async (format) => new Uint8Array(await (await requireFrame().export(format)).arrayBuffer()),
      markSaved: () => requireFrame().markSaved(),
      setAuthor: (name) => requireFrame().configure({ user: name }),
      setUiLocale: (locale) => requireFrame().configure({ locale }),
      setDocumentLanguage: (language) => requireFrame().configure({ documentLanguage: language }),
      getDirtyState: () => dirty,
      focus: () => host.value?.querySelector('iframe')?.focus(),
      destroy,
    };
    expose(api);

    onMounted(() => {
      if (!host.value) return;
      const current = new EdenTextFrame(host.value, frameOptions(props));
      frame = current;
      subscriptions = [
        current.on('dirty', (message) => {
          if (frame !== current) return;
          dirty = message.dirty;
          emit('dirty', dirty);
        }),
        current.on('saveRequest', () => frame === current && emit('saveRequest')),
        current.on('warning', (message) => frame === current && emit('warning', message.warnings)),
        current.on('template', (message) => frame === current && emit('template', { template: message.template, name: message.name })),
      ];
      current.ready.then(async () => {
        if (frame !== current) return;
        emit('ready', api);
        if (props.initialNewDocument) await current.newDocument(props.name);
      }).catch((error) => {
        if (frame === current) emit('error', errorOf(error));
      });
    });

    watch(() => [
      props.user, props.author, props.locale, props.documentLanguage, props.name,
      props.theme, props.chrome, props.accent, props.ai, props.dictation,
      props.grammar, props.templates,
    ], () => {
      if (!frame) return;
      void frame.configure(frameOptions(props)).catch((error) => emit('error', errorOf(error)));
    });

    onBeforeUnmount(destroy);

    return () => h('div', {
      ...attrs,
      ref: host,
      class: ['edentext-vue-host', attrs.class],
      style: attrs.style,
    });
  },
});

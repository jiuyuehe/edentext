import type { ComponentPublicInstance, DefineComponent, HTMLAttributes } from 'vue';

export type EdenTextFormat = 'odt' | 'docx' | 'pdf';
export type EdenTextSource = File | Blob | ArrayBuffer | Uint8Array;

export interface EdentextEditorProps extends HTMLAttributes<HTMLDivElement> {
  /** Path to the self-hosted editor app; defaults to `/edentext/`. */
  editorUrl?: string;
  /** Compatibility alias for editorUrl. */
  assetBaseUrl?: string;
  /** Compatibility alias for editorUrl. */
  url?: string;
  /** Name used for comments and recorded changes. */
  user?: string;
  /** Alias for user. */
  author?: string;
  /** EdenText UI language. */
  locale?: string;
  /** Default language for new documents; a loaded document's language takes precedence. */
  documentLanguage?: string;
  /** File name shown in the editor. */
  name?: string;
  theme?: 'light' | 'dark' | 'allBlack' | 'auto';
  chrome?: 'ribbon' | 'modern';
  accent?: string;
  ai?: boolean | object;
  dictation?: boolean | object;
  grammar?: object;
  templates?: boolean | object;
  /** Start a fresh blank document after the editor is ready. */
  initialNewDocument?: boolean;
}

/** Commands exposed by the Vue component and supplied with its `ready` event. */
export interface EdentextEditorApi {
  newDocument(name?: string): Promise<void>;
  openDocument(source: EdenTextSource, name?: string): Promise<boolean>;
  replaceDocument(source: EdenTextSource, name: string): Promise<boolean>;
  /** Returns a file for the host to persist; call markSaved after the upload succeeds. */
  save(format?: EdenTextFormat): Promise<File>;
  saveAs(format: EdenTextFormat): Promise<File>;
  exportDocument(format: EdenTextFormat): Promise<File>;
  exportDocumentBytes(format: EdenTextFormat): Promise<Uint8Array>;
  markSaved(): Promise<void>;
  setAuthor(name: string): Promise<void>;
  setUiLocale(locale: string): Promise<void>;
  setDocumentLanguage(language: string): Promise<void>;
  getDirtyState(): boolean;
  focus(): void;
  destroy(): void;
}

export declare const EdentextEditor: DefineComponent<EdentextEditorProps> & {
  new (): ComponentPublicInstance<EdentextEditorProps> & EdentextEditorApi;
};

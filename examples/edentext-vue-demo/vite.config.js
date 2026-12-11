import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import edentext from '@edentext/app/vite';

export default defineConfig({
  plugins: [
    vue(),
    edentext({ languages: ['en', 'en-GB'], origins: ['self'] }),
  ],
});

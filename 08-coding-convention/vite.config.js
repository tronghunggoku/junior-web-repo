import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const resolvePath = (relativePath) => fileURLToPath(new URL(relativePath, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Alias `@/` → src/: import nội bộ không phụ thuộc vị trí file (hết '../../../')
    alias: { '@': resolvePath('./src') },
  },
  build: {
    // Multi-page: trang React (bài 2) + bản before/after của bài 1
    rollupOptions: {
      input: {
        main: resolvePath('./index.html'),
        exercise1Before: resolvePath('./exercise-1-format-rename/before/index.html'),
        exercise1After: resolvePath('./exercise-1-format-rename/after/index.html'),
      },
    },
  },
  test: { environment: 'node' },
});

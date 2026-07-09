import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  test: {
    // Sem isso o vitest também varre worktrees temporários de agentes em .claude/,
    // duplicando as suítes.
    exclude: ['**/node_modules/**', '**/dist/**', '.claude/**'],
  },
});

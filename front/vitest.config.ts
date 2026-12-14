import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.js';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
      // jest-dom (toBeInTheDocument...), limpeza do DOM e o MSW ligado em todos os testes.
      setupFiles: ['./src/test/setup.ts'],
      clearMocks: true,
      // Desfaz os vi.spyOn depois de cada teste, mesmo quando o teste falha no meio.
      restoreMocks: true,
      coverage: {
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.test.{ts,tsx}', 'src/main.tsx', 'src/test/**'],
        // Mesmo mínimo do back, cobrado no CI (npm run test:coverage).
        thresholds: { lines: 90, statements: 90, functions: 90, branches: 85 },
      },
    },
  }),
);

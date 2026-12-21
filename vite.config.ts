import { defineConfig, configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'node',
    exclude: [...configDefaults.exclude, 'tests/acceptance/**', 'tests/e2e/**'],
  },
})
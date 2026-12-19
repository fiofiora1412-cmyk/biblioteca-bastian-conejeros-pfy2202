import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import istanbul from 'vite-plugin-istanbul'

const coverageEnabled = process.env.CYPRESS_COVERAGE === 'true'

export default defineConfig({
  base: './',

  plugins: [
    react(),
    tailwindcss(),

    ...(coverageEnabled
      ? [
          istanbul({
            include: 'src/**/*',
            exclude: [
              'node_modules/**',
              'src/tests/**',
              '**/*.test.*',
              '**/*.spec.*',
              'src/mocks/data/libraryData.js',
            ],
            extension: ['.js', '.jsx'],
            requireEnv: false,
          }),
        ]
      : []),
  ],

  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,

    watch: {
      ignored: [
        '**/coverage/**',
        '**/coverage-e2e/**',
        '**/.nyc_output/**',
        '**/cypress/screenshots/**',
        '**/cypress/videos/**',
        '**/cypress/downloads/**',
      ],
    },
  },

  preview: {
    host: 'localhost',
    port: 4173,
    strictPort: true,
  },

  build: {
    sourcemap: coverageEnabled,

    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'graphql-vendor',
              test: /[\\/]node_modules[\\/]graphql[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
})
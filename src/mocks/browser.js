import { setupWorker } from 'msw/browser'
import { handlers } from './handlers.js'

export const worker = setupWorker(...handlers)

if (
  import.meta.env.DEV &&
  import.meta.env.VITE_E2E === 'true'
) {
  window.__libraryWorker = worker
}
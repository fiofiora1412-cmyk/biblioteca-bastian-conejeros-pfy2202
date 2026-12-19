import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'

import App from './App.jsx'
import StartupError from './components/common/StartupError.jsx'
import { environment } from './config/viteEnv.js'
import { bootstrapApplication } from './config/bootstrapApplication.js'
import { store } from './store/store.js'

import './index.css'

const root = createRoot(document.getElementById('root'))

void bootstrapApplication({
  environment,

  loadWorker: () => import('./mocks/browser.js'),

  renderLoading: () => {
    root.render(
      <div
        role="status"
        className="flex min-h-screen items-center justify-center bg-paper text-library-800"
      >
        Iniciando biblioteca...
      </div>,
    )
  },

  renderApplication: () => {
    root.render(
      <StrictMode>
        <Provider store={store}>
          <App />
        </Provider>
      </StrictMode>,
    )
  },

  renderError: (retry) => {
    root.render(<StartupError onRetry={retry} />)
  },

  reload: () => window.location.reload(),

  reportError: (error) => {
    console.error('Error al iniciar el servicio de datos:', error)
  },
})
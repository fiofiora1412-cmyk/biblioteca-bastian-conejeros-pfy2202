import { initializeMocks } from './initializeMocks.js'

export async function bootstrapApplication({
  environment,
  loadWorker,
  renderLoading,
  renderApplication,
  renderError,
  reload,
  reportError,
}) {
  renderLoading()

  try {
    await initializeMocks(environment, loadWorker)

    renderApplication()
  } catch (error) {
    reportError(error)
    renderError(reload)
  }
}
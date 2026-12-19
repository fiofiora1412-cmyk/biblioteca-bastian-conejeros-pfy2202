export async function initializeMocks(environment, loadWorker) {
  if (!environment.enableMocks) {
    return
  }

  const { worker } = await loadWorker()

  const workerUrl = new URL(
    `${environment.baseUrl.replace(/\/?$/, '/')}mockServiceWorker.js`,
    document.baseURI,
  ).href

  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: workerUrl,
    },
  })
}
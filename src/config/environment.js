export function createEnvironment(env = {}) {
  return {
    enableMocks: env.VITE_ENABLE_MOCKS === 'true',
    baseUrl: env.BASE_URL || '/',
    apiBaseUrl: (env.VITE_API_BASE_URL || '').replace(/\/+$/, ''),
  }
}
/**
 * @jest-environment ./src/tests/domEnvironment.cjs
 */

import {
  describe,
  test,
  expect,
  jest,
} from '@jest/globals'

import { bootstrapApplication } from '../config/bootstrapApplication.js'

function createDependencies(overrides = {}) {
  const worker = {
    start: jest.fn().mockResolvedValue(undefined),
  }

  return {
    environment: {
      enableMocks: true,
      baseUrl: '/',
      apiBaseUrl: 'http://localhost:5173',
    },

    loadWorker: jest.fn().mockResolvedValue({ worker }),
    renderLoading: jest.fn(),
    renderApplication: jest.fn(),
    renderError: jest.fn(),
    reload: jest.fn(),
    reportError: jest.fn(),

    ...overrides,
  }
}

describe('Inicializacion de la aplicacion', () => {
  test('presenta el estado inicial de carga', async () => {
    const dependencies = createDependencies()

    const startup = bootstrapApplication(dependencies)

    expect(dependencies.renderLoading).toHaveBeenCalledTimes(1)

    await startup
  })

  test('inicializa el worker y renderiza la aplicacion', async () => {
    const dependencies = createDependencies()

    await bootstrapApplication(dependencies)

    expect(dependencies.loadWorker).toHaveBeenCalledTimes(1)
    expect(dependencies.renderApplication).toHaveBeenCalledTimes(1)
    expect(dependencies.renderError).not.toHaveBeenCalled()
    expect(dependencies.reportError).not.toHaveBeenCalled()
  })

  test('espera la inicializacion antes de renderizar React', async () => {
    let resolveWorker

    const worker = {
      start: jest.fn(
        () => new Promise((resolve) => {
          resolveWorker = resolve
        }),
      ),
    }

    const dependencies = createDependencies({
      loadWorker: jest.fn().mockResolvedValue({ worker }),
    })

    const startup = bootstrapApplication(dependencies)

    await Promise.resolve()

    expect(worker.start).toHaveBeenCalledTimes(1)
    expect(dependencies.renderLoading).toHaveBeenCalledTimes(1)
    expect(dependencies.renderApplication).not.toHaveBeenCalled()

    resolveWorker()

    await startup

    expect(dependencies.renderApplication).toHaveBeenCalledTimes(1)
  })

  test('inicia sin cargar el worker cuando MSW esta deshabilitado', async () => {
    const dependencies = createDependencies({
      environment: {
        enableMocks: false,
        baseUrl: '/',
        apiBaseUrl: '',
      },
    })

    await bootstrapApplication(dependencies)

    expect(dependencies.loadWorker).not.toHaveBeenCalled()
    expect(dependencies.renderApplication).toHaveBeenCalledTimes(1)
    expect(dependencies.renderError).not.toHaveBeenCalled()
  })

  test('gestiona un fallo al importar el modulo del worker', async () => {
    const error = new Error('No fue posible cargar el worker')

    const dependencies = createDependencies({
      loadWorker: jest.fn().mockRejectedValue(error),
    })

    await bootstrapApplication(dependencies)

    expect(dependencies.reportError).toHaveBeenCalledWith(error)
    expect(dependencies.renderError).toHaveBeenCalledTimes(1)
    expect(dependencies.renderApplication).not.toHaveBeenCalled()
  })

  test('gestiona un fallo durante worker.start', async () => {
    const error = new Error('Service Worker no disponible')

    const worker = {
      start: jest.fn().mockRejectedValue(error),
    }

    const dependencies = createDependencies({
      loadWorker: jest.fn().mockResolvedValue({ worker }),
    })

    await bootstrapApplication(dependencies)

    expect(worker.start).toHaveBeenCalledTimes(1)
    expect(dependencies.reportError).toHaveBeenCalledWith(error)
    expect(dependencies.renderError).toHaveBeenCalledWith(
      dependencies.reload,
    )

    expect(dependencies.renderApplication).not.toHaveBeenCalled()
  })

  test('proporciona la accion de recuperacion a la interfaz', async () => {
    const dependencies = createDependencies({
      loadWorker: jest.fn().mockRejectedValue(
        new Error('Error de inicializacion'),
      ),
    })

    await bootstrapApplication(dependencies)

    const retry = dependencies.renderError.mock.calls[0][0]

    expect(dependencies.reload).not.toHaveBeenCalled()

    retry()

    expect(dependencies.reload).toHaveBeenCalledTimes(1)
  })

  test('respeta la ruta base utilizada en el despliegue', async () => {
    const worker = {
      start: jest.fn().mockResolvedValue(undefined),
    }

    const dependencies = createDependencies({
      environment: {
        enableMocks: true,
        baseUrl: '/biblioteca/',
        apiBaseUrl: '',
      },

      loadWorker: jest.fn().mockResolvedValue({ worker }),
    })

    await bootstrapApplication(dependencies)

    expect(worker.start).toHaveBeenCalledWith({
      onUnhandledRequest: 'bypass',
      serviceWorker: {
        url: 'http://localhost:5173/biblioteca/mockServiceWorker.js',
      },
    })

    expect(dependencies.renderApplication).toHaveBeenCalledTimes(1)
  })
})
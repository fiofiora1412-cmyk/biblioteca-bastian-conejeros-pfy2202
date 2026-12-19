import {
  describe,
  test,
  expect,
  jest,
} from '@jest/globals'

import { createEnvironment } from '../config/environment.js'
import { environment } from '../config/viteEnv.js'
import { initializeMocks } from '../config/initializeMocks.js'

describe('createEnvironment', () => {
  test('utiliza valores predeterminados seguros', () => {
    expect(createEnvironment()).toEqual({
      enableMocks: false,
      baseUrl: '/',
      apiBaseUrl: '',
    })
  })

  test('habilita mocks mediante configuracion explicita', () => {
    expect(createEnvironment({
      VITE_ENABLE_MOCKS: 'true',
      BASE_URL: '/biblioteca/',
      VITE_API_BASE_URL: 'https://api.example.com///',
    })).toEqual({
      enableMocks: true,
      baseUrl: '/biblioteca/',
      apiBaseUrl: 'https://api.example.com',
    })
  })

  test.each(['false', 'TRUE', '1', ''])(
    'no activa mocks con el valor %s',
    (value) => {
      expect(createEnvironment({
        VITE_ENABLE_MOCKS: value,
      }).enableMocks).toBe(false)
    },
  )
})

describe('viteEnv real', () => {
  test('exporta la configuracion generada desde el entorno', () => {
    expect(environment).toEqual({
      enableMocks: true,
      baseUrl: '/',
      apiBaseUrl: 'http://localhost:5173',
    })
  })
})

describe('initializeMocks', () => {
  test('no importa MSW cuando esta deshabilitado', async () => {
    const loadWorker = jest.fn()

    await initializeMocks({
      enableMocks: false,
    }, loadWorker)

    expect(loadWorker).not.toHaveBeenCalled()
  })

  test.each([
    ['/', 'http://localhost:5173/mockServiceWorker.js'],
    ['/biblioteca', 'http://localhost:5173/biblioteca/mockServiceWorker.js'],
    ['/biblioteca/', 'http://localhost:5173/biblioteca/mockServiceWorker.js'],
    ['./', 'http://localhost:5173/mockServiceWorker.js'],
  ])('resuelve correctamente la base %s', async (baseUrl, expected) => {
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      'document',
    )

    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: {
        baseURI: 'http://localhost:5173/',
      },
    })

    try {
      const start = jest.fn().mockResolvedValue(undefined)
      const loadWorker = jest.fn().mockResolvedValue({
        worker: { start },
      })

      await initializeMocks({
        enableMocks: true,
        baseUrl,
      }, loadWorker)

      expect(loadWorker).toHaveBeenCalledTimes(1)

      expect(start).toHaveBeenCalledWith({
        onUnhandledRequest: 'bypass',
        serviceWorker: {
          url: expected,
        },
      })
    } finally {
      if (originalDocument) {
        Object.defineProperty(
          globalThis,
          'document',
          originalDocument,
        )
      } else {
        delete globalThis.document
      }
    }
  })

  test('propaga errores al importar el worker', async () => {
    const error = new Error('Worker no disponible')

    const loadWorker = jest.fn().mockRejectedValue(error)

    await expect(initializeMocks({
      enableMocks: true,
      baseUrl: '/',
    }, loadWorker)).rejects.toBe(error)
  })
})
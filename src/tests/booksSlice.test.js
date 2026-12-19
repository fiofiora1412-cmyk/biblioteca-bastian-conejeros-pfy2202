import { describe, test, expect } from '@jest/globals'
import { http, HttpResponse } from 'msw'

import { server } from '../mocks/server.js'
import { createAppStore } from '../store/store.js'

import booksReducer, {
  loadCatalog,
  setSelectedGenre,
} from '../store/slices/booksSlice.js'

import {
  getBooks,
  getGenres,
} from '../mocks/data/libraryRepository.js'

const base = 'http://localhost:5173'

describe('Estado del catalogo', () => {
  test('inicializa el estado del reducer', () => {
    expect(
      booksReducer(undefined, { type: 'unknown' }),
    ).toEqual({
      items: [],
      genres: [],
      selectedGenre: '',
      status: 'idle',
      error: null,
    })
  })

  test('selecciona y elimina el filtro de genero', () => {
    const store = createAppStore()

    store.dispatch(setSelectedGenre('fantasia'))

    expect(
      store.getState().books.selectedGenre,
    ).toBe('fantasia')

    store.dispatch(setSelectedGenre(''))

    expect(
      store.getState().books.selectedGenre,
    ).toBe('')
  })

  test('transita por loading y succeeded', async () => {
    const store = createAppStore()

    const request = store.dispatch(loadCatalog())

    expect(store.getState().books.status).toBe('loading')
    expect(store.getState().books.error).toBeNull()

    const action = await request

    expect(loadCatalog.fulfilled.match(action)).toBe(true)

    expect(store.getState().books).toEqual({
      items: getBooks(),
      genres: getGenres(),
      selectedGenre: '',
      status: 'succeeded',
      error: null,
    })
  })

  test('conserva el genero seleccionado al cargar datos', async () => {
    const store = createAppStore()

    store.dispatch(setSelectedGenre('fantasia'))
    await store.dispatch(loadCatalog())

    expect(
      store.getState().books.selectedGenre,
    ).toBe('fantasia')
  })

  test('evita solicitudes duplicadas durante la carga', async () => {
    const store = createAppStore()

    const first = store.dispatch(loadCatalog())
    const second = await store.dispatch(loadCatalog())

    expect(loadCatalog.rejected.match(second)).toBe(true)
    expect(second.meta.condition).toBe(true)

    const result = await first

    expect(loadCatalog.fulfilled.match(result)).toBe(true)
    expect(store.getState().books.status).toBe('succeeded')
  })

  test('procesa errores HTTP del catalogo', async () => {
    server.use(
      http.get(`${base}/api/books`, () => {
        return HttpResponse.json(
          { message: 'Error simulado' },
          { status: 500 },
        )
      }),
    )

    const store = createAppStore()
    const action = await store.dispatch(loadCatalog())

    expect(loadCatalog.rejected.match(action)).toBe(true)
    expect(action.meta.rejectedWithValue).toBe(true)

    expect(store.getState().books).toMatchObject({
      status: 'failed',
      error: {
        code: 'HTTP',
        status: 500,
        message: 'El servicio no está disponible temporalmente. Intenta nuevamente.',
      },
    })
  })

  test('procesa errores de conexion', async () => {
    server.use(
      http.get(`${base}/api/genres`, () => {
        return HttpResponse.error()
      }),
    )

    const store = createAppStore()

    await store.dispatch(loadCatalog())

    expect(store.getState().books).toMatchObject({
      status: 'failed',
      error: {
        code: 'NETWORK',
        status: null,
      },
    })
  })

  test('rechaza respuestas bibliograficas incompletas', async () => {
    server.use(
      http.get(`${base}/api/books`, () => {
        return HttpResponse.json([{ id: 'incompleto' }])
      }),
    )

    const store = createAppStore()

    await store.dispatch(loadCatalog())

    expect(store.getState().books).toMatchObject({
      status: 'failed',
      error: {
        code: 'DATA',
        status: null,
      },
    })
  })

  test('utiliza un mensaje alternativo sin payload', () => {
    const store = createAppStore()

    store.dispatch(
      loadCatalog.rejected(
        new Error('Error inesperado'),
        'request-id',
        undefined,
      ),
    )

    expect(store.getState().books).toMatchObject({
      status: 'failed',
      error: {
        code: 'UNKNOWN',
        message: 'No fue posible cargar el catálogo.',
        status: null,
      },
    })
  })

  test('elimina el error y recupera el catalogo al reintentar', async () => {
    server.use(
      http.get(`${base}/api/books`, () => {
        return HttpResponse.error()
      }),
    )

    const store = createAppStore()

    await store.dispatch(loadCatalog())

    expect(store.getState().books.status).toBe('failed')

    server.resetHandlers()

    const retry = store.dispatch(loadCatalog())

    expect(store.getState().books.status).toBe('loading')
    expect(store.getState().books.error).toBeNull()

    await retry

    expect(store.getState().books.status).toBe('succeeded')
    expect(store.getState().books.items).toHaveLength(36)
    expect(store.getState().books.genres).toHaveLength(6)
    expect(store.getState().books.error).toBeNull()
  })

  test('acepta un catalogo vacio como respuesta valida', async () => {
    server.use(
      http.get(`${base}/api/books`, () => {
        return HttpResponse.json([])
      }),
    )

    const store = createAppStore()

    await store.dispatch(loadCatalog())

    expect(store.getState().books.status).toBe('succeeded')
    expect(store.getState().books.items).toEqual([])
  })
})
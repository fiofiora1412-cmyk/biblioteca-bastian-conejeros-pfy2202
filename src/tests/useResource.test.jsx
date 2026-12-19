/**
 * @jest-environment ./src/tests/domEnvironment.cjs
 */

import { describe, test, expect } from '@jest/globals'
import { renderHook, waitFor, act } from '@testing-library/react'
import { Provider } from 'react-redux'
import { http, HttpResponse } from 'msw'

import { useResource } from '../hooks/useResource.js'
import { createAppStore } from '../store/store.js'
import { loadCatalog } from '../store/slices/booksSlice.js'
import { loadUsers } from '../store/slices/usersSlice.js'
import { server } from '../mocks/server.js'

import {
  getBooks,
  getGenres,
  getUsersWithLoans,
} from '../mocks/data/libraryRepository.js'

const base = 'http://localhost:5173'

function createWrapper(store) {
  return function Wrapper({ children }) {
    return (
      <Provider store={store}>
        {children}
      </Provider>
    )
  }
}

describe('useResource', () => {
  test('carga automaticamente el catalogo desde idle', async () => {
    const store = createAppStore()

    const { result } = renderHook(
      () => useResource('books', loadCatalog),
      { wrapper: createWrapper(store) },
    )

    expect(result.current.status).toBe('loading')

    await waitFor(() => {
      expect(result.current.status).toBe('succeeded')
    })

    expect(result.current.items).toEqual(getBooks())
    expect(result.current.genres).toEqual(getGenres())
    expect(result.current.error).toBeNull()
  })

  test('carga automaticamente usuarios y prestamos', async () => {
    const store = createAppStore()

    const { result } = renderHook(
      () => useResource('users', loadUsers),
      { wrapper: createWrapper(store) },
    )

    await waitFor(() => {
      expect(result.current.status).toBe('succeeded')
    })

    expect(result.current.items).toEqual(
      getUsersWithLoans(),
    )

    expect(result.current.items).toHaveLength(12)
    expect(result.current.error).toBeNull()
  })

  test('reutiliza un catalogo previamente cargado', () => {
    const initial = createAppStore().getState()

    const store = createAppStore({
      ...initial,
      books: {
        ...initial.books,
        items: getBooks(),
        genres: getGenres(),
        status: 'succeeded',
      },
    })

    let requests = 0

    server.use(
      http.get(`${base}/api/books`, () => {
        requests += 1
        return HttpResponse.json(getBooks())
      }),
    )

    const { result, rerender } = renderHook(
      () => useResource('books', loadCatalog),
      { wrapper: createWrapper(store) },
    )

    expect(result.current.status).toBe('succeeded')
    expect(result.current.items).toHaveLength(36)

    rerender()

    expect(requests).toBe(0)
  })

  test('no inicia otra carga cuando el recurso esta loading', () => {
    const initial = createAppStore().getState()

    const store = createAppStore({
      ...initial,
      books: {
        ...initial.books,
        status: 'loading',
      },
    })

    const { result } = renderHook(
      () => useResource('books', loadCatalog),
      { wrapper: createWrapper(store) },
    )

    expect(result.current.status).toBe('loading')
    expect(result.current.items).toEqual([])
    expect(result.current.error).toBeNull()
  })

  test('expone errores HTTP del catalogo', async () => {
    server.use(
      http.get(`${base}/api/books`, () => {
        return HttpResponse.json(
          { message: 'Error simulado' },
          { status: 500 },
        )
      }),
    )

    const store = createAppStore()

    const { result } = renderHook(
      () => useResource('books', loadCatalog),
      { wrapper: createWrapper(store) },
    )

    await waitFor(() => {
      expect(result.current.status).toBe('failed')
    })

    expect(result.current.error).toMatchObject({
      code: 'HTTP',
      status: 500,
    })
  })

  test('recupera el catalogo mediante retry', async () => {
    server.use(
      http.get(`${base}/api/books`, () => {
        return HttpResponse.error()
      }),
    )

    const store = createAppStore()

    const { result } = renderHook(
      () => useResource('books', loadCatalog),
      { wrapper: createWrapper(store) },
    )

    await waitFor(() => {
      expect(result.current.status).toBe('failed')
    })

    expect(result.current.error.code).toBe('NETWORK')

    server.resetHandlers()

    await act(async () => {
      await result.current.retry()
    })

    expect(result.current.status).toBe('succeeded')
    expect(result.current.items).toHaveLength(36)
    expect(result.current.error).toBeNull()
  })

  test('recupera usuarios despues de un error GraphQL', async () => {
    server.use(
      http.post(`${base}/graphql`, () => {
        return HttpResponse.json({
          errors: [{ message: 'Error simulado' }],
        })
      }),
    )

    const store = createAppStore()

    const { result } = renderHook(
      () => useResource('users', loadUsers),
      { wrapper: createWrapper(store) },
    )

    await waitFor(() => {
      expect(result.current.status).toBe('failed')
    })

    expect(result.current.error.code).toBe('GRAPHQL')

    server.resetHandlers()

    await act(async () => {
      await result.current.retry()
    })

    expect(result.current.status).toBe('succeeded')
    expect(result.current.items).toHaveLength(12)
    expect(result.current.error).toBeNull()
  })

  test('conserva el estado failed hasta solicitar un reintento', () => {
    const initial = createAppStore().getState()

    const error = {
      code: 'NETWORK',
      message: 'Sin conexion',
      status: null,
    }

    const store = createAppStore({
      ...initial,
      books: {
        ...initial.books,
        status: 'failed',
        error,
      },
    })

    const { result, rerender } = renderHook(
      () => useResource('books', loadCatalog),
      { wrapper: createWrapper(store) },
    )

    rerender()

    expect(result.current.status).toBe('failed')
    expect(result.current.error).toEqual(error)
  })
})
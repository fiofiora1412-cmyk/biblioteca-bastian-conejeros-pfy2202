import { describe, test, expect } from '@jest/globals'
import { http, HttpResponse } from 'msw'

import { server } from '../mocks/server.js'
import { createAppStore } from '../store/store.js'

import usersReducer, {
  loadUsers,
} from '../store/slices/usersSlice.js'

import {
  getUsersWithLoans,
} from '../mocks/data/libraryRepository.js'

const endpoint = 'http://localhost:5173/graphql'

describe('Estado de usuarios y prestamos', () => {
  test('inicializa el estado del reducer', () => {
    expect(
      usersReducer(undefined, { type: 'unknown' }),
    ).toEqual({
      items: [],
      status: 'idle',
      error: null,
    })
  })

  test('transita por loading y succeeded', async () => {
    const store = createAppStore()

    const request = store.dispatch(loadUsers())

    expect(store.getState().users.status).toBe('loading')
    expect(store.getState().users.error).toBeNull()

    const action = await request

    expect(loadUsers.fulfilled.match(action)).toBe(true)

    expect(store.getState().users).toEqual({
      items: getUsersWithLoans(),
      status: 'succeeded',
      error: null,
    })
  })

  test('evita solicitudes duplicadas durante la carga', async () => {
    const store = createAppStore()

    const first = store.dispatch(loadUsers())
    const second = await store.dispatch(loadUsers())

    expect(loadUsers.rejected.match(second)).toBe(true)
    expect(second.meta.condition).toBe(true)

    const result = await first

    expect(loadUsers.fulfilled.match(result)).toBe(true)
    expect(store.getState().users.status).toBe('succeeded')
  })

  test('procesa errores HTTP 500', async () => {
    server.use(
      http.post(endpoint, () => {
        return HttpResponse.json(
          { message: 'Error simulado' },
          { status: 500 },
        )
      }),
    )

    const store = createAppStore()
    const action = await store.dispatch(loadUsers())

    expect(loadUsers.rejected.match(action)).toBe(true)
    expect(action.meta.rejectedWithValue).toBe(true)

    expect(store.getState().users).toMatchObject({
      status: 'failed',
      error: {
        code: 'HTTP',
        status: 500,
      },
    })
  })

  test('procesa errores propios de GraphQL', async () => {
    server.use(
      http.post(endpoint, () => {
        return HttpResponse.json({
          errors: [{ message: 'Error simulado' }],
        })
      }),
    )

    const store = createAppStore()

    await store.dispatch(loadUsers())

    expect(store.getState().users).toMatchObject({
      status: 'failed',
      error: {
        code: 'GRAPHQL',
        status: null,
      },
    })
  })

  test('procesa errores de conexion', async () => {
    server.use(
      http.post(endpoint, () => HttpResponse.error()),
    )

    const store = createAppStore()

    await store.dispatch(loadUsers())

    expect(store.getState().users).toMatchObject({
      status: 'failed',
      error: {
        code: 'NETWORK',
        status: null,
      },
    })
  })

  test('rechaza usuarios con datos incompletos', async () => {
    server.use(
      http.post(endpoint, () => {
        return HttpResponse.json({
          data: {
            users: [{ id: 'incompleto' }],
          },
        })
      }),
    )

    const store = createAppStore()

    await store.dispatch(loadUsers())

    expect(store.getState().users).toMatchObject({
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
      loadUsers.rejected(
        new Error('Error inesperado'),
        'request-id',
        undefined,
      ),
    )

    expect(store.getState().users).toMatchObject({
      status: 'failed',
      error: {
        code: 'UNKNOWN',
        message: 'No fue posible cargar los usuarios.',
        status: null,
      },
    })
  })

  test('elimina el error y recupera los usuarios al reintentar', async () => {
    server.use(
      http.post(endpoint, () => HttpResponse.error()),
    )

    const store = createAppStore()

    await store.dispatch(loadUsers())

    expect(store.getState().users.status).toBe('failed')

    server.resetHandlers()

    const retry = store.dispatch(loadUsers())

    expect(store.getState().users.status).toBe('loading')
    expect(store.getState().users.error).toBeNull()

    await retry

    expect(store.getState().users.status).toBe('succeeded')
    expect(store.getState().users.items).toHaveLength(12)
    expect(store.getState().users.error).toBeNull()
  })

  test('acepta una lista vacia de usuarios', async () => {
    server.use(
      http.post(endpoint, () => {
        return HttpResponse.json({
          data: { users: [] },
        })
      }),
    )

    const store = createAppStore()

    await store.dispatch(loadUsers())

    expect(store.getState().users.status).toBe('succeeded')
    expect(store.getState().users.items).toEqual([])
  })
})
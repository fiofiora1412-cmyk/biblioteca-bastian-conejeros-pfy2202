import { describe, test, expect } from '@jest/globals'
import { http, graphql, HttpResponse } from 'msw'

import { server } from '../mocks/server.js'
import { fetchUsersWithLoans } from '../services/graphqlApi.js'
import { GET_USERS_WITH_LOANS } from '../graphql/queries.js'
import { getUsersWithLoans } from '../mocks/data/libraryRepository.js'

const endpoint = 'http://localhost:5173/graphql'
const api = graphql.link(endpoint)

describe('API GraphQL de biblioteca', () => {
  test('recupera usuarios y prestamos', async () => {
    const users = await fetchUsersWithLoans()

    expect(users).toEqual(getUsersWithLoans())
    expect(users).toHaveLength(12)

    expect(
      users.flatMap(user => user.loans),
    ).toHaveLength(24)
  })

  test('envia la operacion y consulta correctas', async () => {
    server.use(
      http.post(endpoint, async ({ request }) => {
        const body = await request.json()

        expect(body.operationName).toBe('GetUsersWithLoans')
        expect(body.query).toBe(GET_USERS_WITH_LOANS)

        expect(
          request.headers.get('Content-Type'),
        ).toBe('application/json')

        return HttpResponse.json({
          data: { users: [] },
        })
      }),
    )

    await expect(fetchUsersWithLoans()).resolves.toEqual([])
  })

  test('acepta una lista vacia de usuarios', async () => {
    server.use(
      api.query('GetUsersWithLoans', () => {
        return HttpResponse.json({
          data: { users: [] },
        })
      }),
    )

    await expect(fetchUsersWithLoans()).resolves.toEqual([])
  })

  test('identifica errores propios de GraphQL', async () => {
    server.use(
      api.query('GetUsersWithLoans', () => {
        return HttpResponse.json({
          errors: [{ message: 'Error simulado' }],
        })
      }),
    )

    await expect(fetchUsersWithLoans()).rejects.toMatchObject({
      code: 'GRAPHQL',
      status: null,
    })
  })

  test('rechaza respuestas parciales con errores', async () => {
    server.use(
      api.query('GetUsersWithLoans', () => {
        return HttpResponse.json({
          data: { users: [] },
          errors: [{ message: 'Respuesta parcial' }],
        })
      }),
    )

    await expect(fetchUsersWithLoans()).rejects.toMatchObject({
      code: 'GRAPHQL',
    })
  })

  test.each([
    null,
    {},
    { data: null },
    { data: {} },
    { data: { users: null } },
    { data: { users: [{}] } },
  ])('rechaza respuestas con datos invalidos', async (response) => {
    server.use(
      http.post(endpoint, () => {
        return HttpResponse.json(response)
      }),
    )

    await expect(fetchUsersWithLoans()).rejects.toMatchObject({
      code: 'DATA',
    })
  })

  test('acepta respuestas con arreglo de errores vacio', async () => {
    server.use(
      api.query('GetUsersWithLoans', () => {
        return HttpResponse.json({
          data: { users: [] },
          errors: [],
        })
      }),
    )

    await expect(fetchUsersWithLoans()).resolves.toEqual([])
  })

  test('propaga errores HTTP', async () => {
    server.use(
      http.post(endpoint, () => {
        return HttpResponse.json(
          { message: 'Servicio no disponible' },
          { status: 500 },
        )
      }),
    )

    await expect(fetchUsersWithLoans()).rejects.toMatchObject({
      code: 'HTTP',
      status: 500,
    })
  })

  test('propaga errores de conexion', async () => {
    server.use(
      http.post(endpoint, () => HttpResponse.error()),
    )

    await expect(fetchUsersWithLoans()).rejects.toMatchObject({
      code: 'NETWORK',
    })
  })

  test('rechaza respuestas JSON malformadas', async () => {
    server.use(
      http.post(endpoint, () => {
        return HttpResponse.text('JSON invalido')
      }),
    )

    await expect(fetchUsersWithLoans()).rejects.toMatchObject({
      code: 'DATA',
    })
  })
})
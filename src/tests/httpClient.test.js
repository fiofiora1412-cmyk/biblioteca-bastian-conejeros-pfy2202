import { describe, test, expect } from '@jest/globals'
import { http, HttpResponse } from 'msw'

import { server } from '../mocks/server.js'
import { requestJson } from '../services/httpClient.js'
import { ApiError } from '../services/apiError.js'

const endpoint = 'http://localhost:5173/api/test'

describe('Cliente HTTP', () => {
  test('procesa una respuesta JSON exitosa', async () => {
    server.use(
      http.get(endpoint, () => {
        return HttpResponse.json({ success: true })
      }),
    )

    await expect(requestJson(endpoint)).resolves.toEqual({
      success: true,
    })
  })

  test('envia correctamente metodo, cabeceras y cuerpo', async () => {
    server.use(
      http.post(endpoint, async ({ request }) => {
        return HttpResponse.json({
          method: request.method,
          contentType: request.headers.get('Content-Type'),
          body: await request.json(),
        })
      }),
    )

    const result = await requestJson(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id: 'BOOK-1' }),
    })

    expect(result).toEqual({
      method: 'POST',
      contentType: 'application/json',
      body: { id: 'BOOK-1' },
    })
  })

  test.each([400, 401, 403, 404, 500, 503])(
    'procesa el error HTTP %s',
    async (status) => {
      server.use(
        http.get(endpoint, () => {
          return HttpResponse.json(
            { message: 'Error simulado' },
            { status },
          )
        }),
      )

      await expect(requestJson(endpoint)).rejects.toMatchObject({
        name: 'ApiError',
        code: 'HTTP',
        status,
      })
    },
  )

  test('identifica errores de conexion', async () => {
    server.use(
      http.get(endpoint, () => HttpResponse.error()),
    )

    await expect(requestJson(endpoint)).rejects.toMatchObject({
      name: 'ApiError',
      code: 'NETWORK',
      status: null,
    })
  })

  test('rechaza respuestas que no contienen JSON valido', async () => {
    server.use(
      http.get(endpoint, () => {
        return HttpResponse.text('Respuesta invalida')
      }),
    )

    await expect(requestJson(endpoint)).rejects.toMatchObject({
      name: 'ApiError',
      code: 'DATA',
      status: null,
    })
  })

  test('conserva el tipo ApiError', async () => {
    server.use(
      http.get(endpoint, () => HttpResponse.error()),
    )

    await expect(requestJson(endpoint)).rejects.toBeInstanceOf(
      ApiError,
    )
  })
})
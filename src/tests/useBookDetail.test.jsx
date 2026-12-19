/**
 * @jest-environment ./src/tests/domEnvironment.cjs
 */

import { describe, test, expect } from '@jest/globals'
import { renderHook, waitFor, act } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { useBookDetail } from '../hooks/useBookDetail.js'
import { server } from '../mocks/server.js'
import { getBooks } from '../mocks/data/libraryRepository.js'

const base = 'http://localhost:5173'
const books = getBooks()
const firstBook = books[0]
const secondBook = books[1]

function deferred() {
  let resolve

  const promise = new Promise((complete) => {
    resolve = complete
  })

  return { promise, resolve }
}

describe('useBookDetail', () => {
  test('inicia con un estado de carga', async () => {
    const { result } = renderHook(
      () => useBookDetail(firstBook.id),
    )

    expect(result.current.status).toBe('loading')
    expect(result.current.book).toBeNull()
    expect(result.current.error).toBeNull()

    await waitFor(() => {
      expect(result.current.status).toBe('succeeded')
    })
  })

  test('recupera el detalle bibliografico solicitado', async () => {
    const { result } = renderHook(
      () => useBookDetail(firstBook.id),
    )

    await waitFor(() => {
      expect(result.current.status).toBe('succeeded')
    })

    expect(result.current.book).toMatchObject({
      id: firstBook.id,
      title: firstBook.title,
      author: firstBook.author,
      isbn: firstBook.isbn,
    })

    expect(
      Array.isArray(result.current.book.borrowers),
    ).toBe(true)

    expect(result.current.error).toBeNull()
  })

  test('procesa un libro inexistente', async () => {
    const { result } = renderHook(
      () => useBookDetail('libro-inexistente'),
    )

    await waitFor(() => {
      expect(result.current.status).toBe('failed')
    })

    expect(result.current.book).toBeNull()

    expect(result.current.error).toMatchObject({
      code: 'HTTP',
      status: 404,
    })
  })

  test('procesa errores HTTP 500', async () => {
    server.use(
      http.get(`${base}/api/books/:id`, () => {
        return HttpResponse.json(
          { message: 'Error simulado' },
          { status: 500 },
        )
      }),
    )

    const { result } = renderHook(
      () => useBookDetail(firstBook.id),
    )

    await waitFor(() => {
      expect(result.current.status).toBe('failed')
    })

    expect(result.current.error).toMatchObject({
      code: 'HTTP',
      status: 500,
    })

    expect(result.current.book).toBeNull()
  })

  test('procesa errores de conexion', async () => {
    server.use(
      http.get(`${base}/api/books/:id`, () => {
        return HttpResponse.error()
      }),
    )

    const { result } = renderHook(
      () => useBookDetail(firstBook.id),
    )

    await waitFor(() => {
      expect(result.current.status).toBe('failed')
    })

    expect(result.current.error.code).toBe('NETWORK')
    expect(result.current.book).toBeNull()
  })

  test('rechaza detalles bibliograficos incompletos', async () => {
    server.use(
      http.get(`${base}/api/books/:id`, () => {
        return HttpResponse.json({
          id: firstBook.id,
        })
      }),
    )

    const { result } = renderHook(
      () => useBookDetail(firstBook.id),
    )

    await waitFor(() => {
      expect(result.current.status).toBe('failed')
    })

    expect(result.current.error.code).toBe('DATA')
    expect(result.current.book).toBeNull()
  })

  test('recupera el libro despues de un reintento', async () => {
    server.use(
      http.get(`${base}/api/books/:id`, () => {
        return HttpResponse.error()
      }),
    )

    const { result } = renderHook(
      () => useBookDetail(firstBook.id),
    )

    await waitFor(() => {
      expect(result.current.status).toBe('failed')
    })

    server.resetHandlers()

    act(() => {
      result.current.retry()
    })

    expect(result.current.status).toBe('loading')
    expect(result.current.error).toBeNull()

    await waitFor(() => {
      expect(result.current.status).toBe('succeeded')
    })

    expect(result.current.book.id).toBe(firstBook.id)
    expect(result.current.error).toBeNull()
  })

  test('actualiza el detalle al cambiar el identificador', async () => {
    const { result, rerender } = renderHook(
      ({ id }) => useBookDetail(id),
      {
        initialProps: { id: firstBook.id },
      },
    )

    await waitFor(() => {
      expect(result.current.status).toBe('succeeded')
    })

    expect(result.current.book.id).toBe(firstBook.id)

    rerender({ id: secondBook.id })

    expect(result.current.status).toBe('loading')
    expect(result.current.book).toBeNull()

    await waitFor(() => {
      expect(result.current.status).toBe('succeeded')
      expect(result.current.book.id).toBe(secondBook.id)
    })
  })

  test.each(['success', 'error'])(
    'ignora una respuesta obsoleta de tipo %s',
    async (responseType) => {
      const started = deferred()
      const release = deferred()
      const completed = deferred()

      server.use(
        http.get(
          `${base}/api/books/${firstBook.id}`,
          async () => {
            started.resolve()

            await release.promise

            if (responseType === 'error') {
              return HttpResponse.error()
            }

            return HttpResponse.json(firstBook)
          },
        ),
      )

      const onResponse = ({ request }) => {
        if (
          request.url.endsWith(
            `/api/books/${firstBook.id}`,
          )
        ) {
          completed.resolve()
        }
      }

      server.events.on('response:mocked', onResponse)

      const { result, rerender } = renderHook(
        ({ id }) => useBookDetail(id),
        {
          initialProps: { id: firstBook.id },
        },
      )

      try {
        await started.promise

        rerender({ id: secondBook.id })

        await waitFor(() => {
          expect(result.current.status).toBe('succeeded')
          expect(result.current.book.id).toBe(secondBook.id)
        })

        await act(async () => {
          release.resolve()

          if (responseType === 'success') {
            await completed.promise
          }

          await new Promise(resolve => setTimeout(resolve, 50))
        })

        expect(result.current.status).toBe('succeeded')
        expect(result.current.book.id).toBe(secondBook.id)
        expect(result.current.error).toBeNull()
      } finally {
        release.resolve()
        server.events.removeListener(
          'response:mocked',
          onResponse,
        )
      }
    },
  )

  test('permite desmontar el hook durante una solicitud', async () => {
    const started = deferred()
    const release = deferred()
    const completed = deferred()

    server.use(
      http.get(
        `${base}/api/books/${firstBook.id}`,
        async () => {
          started.resolve()

          await release.promise

          return HttpResponse.json(firstBook)
        },
      ),
    )

    const onResponse = ({ request }) => {
      if (
        request.url.endsWith(
          `/api/books/${firstBook.id}`,
        )
      ) {
        completed.resolve()
      }
    }

    server.events.on('response:mocked', onResponse)

    const { result, unmount } = renderHook(
      () => useBookDetail(firstBook.id),
    )

    try {
      await started.promise

      expect(result.current.status).toBe('loading')

      unmount()

      await act(async () => {
        release.resolve()
        await completed.promise
        await new Promise(resolve => setTimeout(resolve, 50))
      })

      expect(result.current.status).toBe('loading')
    } finally {
      release.resolve()
      server.events.removeListener(
        'response:mocked',
        onResponse,
      )
    }
  })
})
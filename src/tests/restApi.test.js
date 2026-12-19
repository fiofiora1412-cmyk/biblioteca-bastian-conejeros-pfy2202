import { describe, test, expect } from '@jest/globals'
import { http, HttpResponse } from 'msw'

import { server } from '../mocks/server.js'

import {
  fetchGenres,
  fetchBooks,
  fetchBookById,
} from '../services/restApi.js'

import {
  getGenres,
  getBooks,
  getBookById,
} from '../mocks/data/libraryRepository.js'

const base = 'http://localhost:5173'

describe('API REST de biblioteca', () => {
  test('recupera todos los generos', async () => {
    const genres = await fetchGenres()

    expect(genres).toEqual(getGenres())
    expect(genres).toHaveLength(6)
  })

  test('recupera el catalogo completo', async () => {
    const books = await fetchBooks()

    expect(books).toEqual(getBooks())
    expect(books).toHaveLength(36)
  })

  test('recupera libros filtrados por genero', async () => {
    const genre = getGenres()[0]

    const books = await fetchBooks(genre.id)

    expect(books).toEqual(getBooks(genre.id))
    expect(books.length).toBeGreaterThan(0)

    expect(
      books.every(book => book.genreId === genre.id),
    ).toBe(true)
  })

  test('devuelve una lista vacia para un genero inexistente', async () => {
    await expect(
      fetchBooks('genero-inexistente'),
    ).resolves.toEqual([])
  })

  test('codifica correctamente los parametros de consulta', async () => {
    const genre = 'ciencia & fantasia'

    server.use(
      http.get(`${base}/api/books`, ({ request }) => {
        const url = new URL(request.url)

        expect(url.searchParams.get('genre')).toBe(genre)

        return HttpResponse.json([])
      }),
    )

    await expect(fetchBooks(genre)).resolves.toEqual([])
  })

  test('recupera el detalle de un libro', async () => {
    const book = getBooks()[0]

    await expect(fetchBookById(book.id)).resolves.toEqual(
      getBookById(book.id),
    )
  })

  test('identifica libros inexistentes', async () => {
    await expect(
      fetchBookById('libro-inexistente'),
    ).rejects.toMatchObject({
      code: 'HTTP',
      status: 404,
    })
  })

  test('acepta un catalogo vacio', async () => {
    server.use(
      http.get(`${base}/api/books`, () => {
        return HttpResponse.json([])
      }),
    )

    await expect(fetchBooks()).resolves.toEqual([])
  })

  test('rechaza generos con estructura invalida', async () => {
    server.use(
      http.get(`${base}/api/genres`, () => {
        return HttpResponse.json([{ id: 'test' }])
      }),
    )

    await expect(fetchGenres()).rejects.toMatchObject({
      code: 'DATA',
    })
  })

  test('rechaza libros con estructura invalida', async () => {
    server.use(
      http.get(`${base}/api/books`, () => {
        return HttpResponse.json([{ title: 'Incompleto' }])
      }),
    )

    await expect(fetchBooks()).rejects.toMatchObject({
      code: 'DATA',
    })
  })

  test('rechaza detalles incompletos', async () => {
    server.use(
      http.get(`${base}/api/books/:id`, () => {
        return HttpResponse.json({ id: 'test' })
      }),
    )

    await expect(fetchBookById('test')).rejects.toMatchObject({
      code: 'DATA',
    })
  })

  test('propaga errores del servidor', async () => {
    server.use(
      http.get(`${base}/api/books`, () => {
        return HttpResponse.json(
          { message: 'Servicio no disponible' },
          { status: 503 },
        )
      }),
    )

    await expect(fetchBooks()).rejects.toMatchObject({
      code: 'HTTP',
      status: 503,
    })
  })

  test('propaga errores de conexion', async () => {
    server.use(
      http.get(`${base}/api/genres`, () => {
        return HttpResponse.error()
      }),
    )

    await expect(fetchGenres()).rejects.toMatchObject({
      code: 'NETWORK',
    })
  })
})
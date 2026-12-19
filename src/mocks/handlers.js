import { http, graphql, HttpResponse } from 'msw'
import {
  getGenres,
  getBooks,
  getBookById,
  getUsersWithLoans,
} from './data/libraryRepository.js'

export const handlers = [
  http.get('*/api/genres', () => {
    return HttpResponse.json(getGenres())
  }),

  http.get('*/api/books', ({ request }) => {
    const url = new URL(request.url)
    const genre = url.searchParams.get('genre')

    return HttpResponse.json(getBooks(genre))
  }),

  http.get('*/api/books/:id', ({ params }) => {
    const book = getBookById(params.id)

    if (!book) {
      return HttpResponse.json(
        { message: 'Libro no encontrado' },
        { status: 404 },
      )
    }

    return HttpResponse.json(book)
  }),

  graphql.link('*/graphql').query('GetUsersWithLoans', () => {
    return HttpResponse.json({
      data: {
        users: getUsersWithLoans(),
      },
    })
  }),
]
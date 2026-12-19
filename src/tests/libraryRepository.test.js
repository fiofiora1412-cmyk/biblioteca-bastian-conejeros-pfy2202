import { describe, test, expect } from '@jest/globals'

import {
  getBooks,
  getGenres,
  getBookById,
  getUsersWithLoans,
  enrichBook,
} from '../mocks/data/libraryRepository.js'

describe('Repositorio bibliotecario', () => {
  test('contiene seis generos literarios', () => {
    expect(getGenres()).toHaveLength(6)
  })

  test('contiene 36 libros con ISBN e ID unicos', () => {
    const books = getBooks()

    expect(books).toHaveLength(36)
    expect(new Set(books.map(book => book.isbn)).size).toBe(36)
    expect(new Set(books.map(book => book.id)).size).toBe(36)
  })

  test('limita cada genero a un maximo de diez libros', () => {
    for (const genre of getGenres()) {
      const books = getBooks(genre.id)

      expect(books.length).toBeGreaterThan(0)
      expect(books.length).toBeLessThanOrEqual(10)

      expect(
        books.every(book => book.genreId === genre.id),
      ).toBe(true)
    }
  })

  test('devuelve una lista vacia para un genero inexistente', () => {
    expect(getBooks('inexistente')).toEqual([])
  })

  test('mantiene consistencia en los ejemplares', () => {
    const books = getBooks()

    const totals = books.reduce((result, book) => ({
      total: result.total + book.totalCopies,
      available: result.available + book.availableCopies,
      loaned: result.loaned + book.loanedCopies,
    }), {
      total: 0,
      available: 0,
      loaned: 0,
    })

    expect(totals).toEqual({
      total: 143,
      available: 125,
      loaned: 18,
    })
  })

  test('mantiene consistencia individual de disponibilidad', () => {
    for (const book of getBooks()) {
      expect(book.availableCopies).toBeGreaterThanOrEqual(0)
      expect(book.loanedCopies).toBeGreaterThanOrEqual(0)

      expect(
        book.availableCopies + book.loanedCopies,
      ).toBe(book.totalCopies)

      expect(book.borrowers).toHaveLength(book.loanedCopies)
    }
  })

  test('recupera un libro por identificador', () => {
    const book = getBooks()[0]

    expect(getBookById(book.id)).toEqual(book)
  })

  test('devuelve null para un libro inexistente', () => {
    expect(getBookById('inexistente')).toBeNull()
  })

  test('enriquece un libro sin modificar el argumento', () => {
    const original = {
      id: 'test',
      genreId: 'inexistente',
      totalCopies: 3,
    }

    const result = enrichBook(original)

    expect(result).not.toBe(original)
    expect(result.availableCopies).toBe(3)
    expect(result.loanedCopies).toBe(0)
    expect(result.borrowers).toEqual([])
    expect(result.genre).toBeUndefined()

    expect(original).not.toHaveProperty('availableCopies')
  })

  test('contiene doce usuarios y veinticuatro prestamos', () => {
    const users = getUsersWithLoans()
    const loans = users.flatMap(user => user.loans)

    expect(users).toHaveLength(12)
    expect(loans).toHaveLength(24)

    expect(
      loans.filter(loan => loan.status === 'active'),
    ).toHaveLength(18)

    expect(
      loans.filter(loan => loan.status === 'returned'),
    ).toHaveLength(6)
  })

  test('todos los prestamos referencian libros existentes', () => {
    const users = getUsersWithLoans()

    for (const user of users) {
      for (const loan of user.loans) {
        expect(loan.book).not.toBeNull()
        expect(loan.book.id).toBe(loan.bookId)
      }
    }
  })
})
import { describe, test, expect } from '@jest/globals'

import {
  isBook,
  isGenre,
  isLoan,
  isUser,
  validateItem,
  validateList,
} from '../services/validators.js'

import {
  getBooks,
  getGenres,
  getUsersWithLoans,
} from '../mocks/data/libraryRepository.js'

const books = getBooks()
const users = getUsersWithLoans()
const book = books.find(item => item.loanedCopies > 0)
const loans = users.flatMap(user => user.loans)
const activeLoan = loans.find(loan => loan.status === 'active')
const returnedLoan = loans.find(loan => loan.status === 'returned')

describe('Validacion de generos', () => {
  test('acepta todos los generos del repositorio', () => {
    expect(getGenres().every(isGenre)).toBe(true)
  })

  test.each([
    null,
    {},
    { id: '', name: 'Fantasia' },
    { id: 'fantasia', name: ' ' },
    { id: 1, name: 'Fantasia' },
  ])('rechaza un genero invalido', (value) => {
    expect(isGenre(value)).toBe(false)
  })
})

describe('Validacion de libros', () => {
  test('acepta todos los libros del repositorio', () => {
    expect(books.every(isBook)).toBe(true)
  })

  test('rechaza libros ausentes', () => {
    expect(isBook(null)).toBe(false)
  })

  test.each([
    ['id', ''],
    ['title', ''],
    ['author', null],
    ['isbn', ' '],
    ['genreId', undefined],
    ['genre', ''],
    ['totalCopies', 1.5],
    ['availableCopies', '3'],
    ['loanedCopies', 1.5],
    ['availableCopies', -1],
    ['loanedCopies', -1],
    ['totalCopies', 999],
    ['borrowers', null],
    ['borrowers', []],
  ])('rechaza el campo invalido %s', (field, value) => {
    expect(isBook({
      ...book,
      [field]: value,
    })).toBe(false)
  })

  test.each([
    null,
    { id: '', name: 'Lector' },
    { id: 'USER-1', name: '' },
  ])('rechaza prestatarios invalidos', (borrower) => {
    const borrowers = [...book.borrowers]

    borrowers[0] = borrower

    expect(isBook({
      ...book,
      borrowers,
    })).toBe(false)
  })
})

describe('Validacion de prestamos', () => {
  test('acepta prestamos activos y devueltos', () => {
    expect(isLoan(activeLoan)).toBe(true)
    expect(isLoan(returnedLoan)).toBe(true)
    expect(loans.every(isLoan)).toBe(true)
  })

  test('rechaza prestamos ausentes', () => {
    expect(isLoan(null)).toBe(false)
  })

  test.each([
    ['id', ''],
    ['loanDate', ''],
    ['dueDate', null],
    ['status', 'unknown'],
    ['returnDate', '2026-12-18'],
    ['book', null],
    ['book', { ...activeLoan.book, title: '' }],
    ['book', { ...activeLoan.book, author: '' }],
    ['book', { ...activeLoan.book, isbn: '' }],
  ])('rechaza el campo invalido %s', (field, value) => {
    expect(isLoan({
      ...activeLoan,
      [field]: value,
    })).toBe(false)
  })

  test('rechaza devoluciones sin fecha', () => {
    expect(isLoan({
      ...returnedLoan,
      returnDate: null,
    })).toBe(false)
  })
})

describe('Validacion de usuarios', () => {
  test('acepta los usuarios del repositorio', () => {
    expect(users.every(isUser)).toBe(true)
  })

  test.each([
    null,
    {},
    { id: '', name: 'Lector', loans: [] },
    { id: 'USER-1', name: '', loans: [] },
    { id: 'USER-1', name: 'Lector', loans: null },
    { id: 'USER-1', name: 'Lector', loans: [{}] },
  ])('rechaza usuarios invalidos', (value) => {
    expect(isUser(value)).toBe(false)
  })
})

describe('Validacion de respuestas', () => {
  test('conserva listas validas', () => {
    expect(validateList(books, isBook)).toBe(books)
    expect(validateList([], isBook)).toEqual([])
  })

  test('conserva elementos validos', () => {
    expect(validateItem(book, isBook)).toBe(book)
  })

  test.each([[null], [{}], [[{}]]])(
    'rechaza listas invalidas',
    (value) => {
      expect(() => validateList(value, isBook)).toThrow(
        'La información recibida tiene un formato inesperado.',
      )
    },
  )

  test('rechaza elementos invalidos', () => {
    expect(() => validateItem({}, isBook)).toThrow(
      'La información recibida tiene un formato inesperado.',
    )
  })
})
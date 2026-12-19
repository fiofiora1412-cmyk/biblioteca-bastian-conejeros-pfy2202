import { describe, test, expect } from '@jest/globals'

import { createAppStore } from '../store/store.js'

import {
  loadCatalog,
  setSelectedGenre,
} from '../store/slices/booksSlice.js'

import {
  loadUsers,
} from '../store/slices/usersSlice.js'

import {
  selectBooks,
  selectGenres,
  selectUsers,
  selectSelectedGenre,
  selectFilteredBooks,
  selectStatistics,
} from '../store/selectors.js'

import {
  getBooks,
  getGenres,
  getUsersWithLoans,
} from '../mocks/data/libraryRepository.js'

function createLoadedStore() {
  const initial = createAppStore().getState()

  return createAppStore({
    books: {
      ...initial.books,
      items: getBooks(),
      genres: getGenres(),
      status: 'succeeded',
    },
    users: {
      ...initial.users,
      items: getUsersWithLoans(),
      status: 'succeeded',
    },
  })
}

describe('Selectores basicos', () => {
  test('recupera los libros del estado', () => {
    const state = createLoadedStore().getState()

    expect(selectBooks(state)).toBe(state.books.items)
    expect(selectBooks(state)).toHaveLength(36)
  })

  test('recupera los generos del estado', () => {
    const state = createLoadedStore().getState()

    expect(selectGenres(state)).toBe(state.books.genres)
    expect(selectGenres(state)).toHaveLength(6)
  })

  test('recupera los usuarios del estado', () => {
    const state = createLoadedStore().getState()

    expect(selectUsers(state)).toBe(state.users.items)
    expect(selectUsers(state)).toHaveLength(12)
  })

  test('recupera el genero seleccionado', () => {
    const store = createLoadedStore()

    store.dispatch(setSelectedGenre('fantasia'))

    expect(
      selectSelectedGenre(store.getState()),
    ).toBe('fantasia')
  })
})

describe('Selector de libros filtrados', () => {
  test('devuelve una lista vacia en el estado inicial', () => {
    const state = createAppStore().getState()

    expect(selectFilteredBooks(state)).toEqual([])
  })

  test('devuelve todo el catalogo sin filtros', () => {
    const state = createLoadedStore().getState()

    expect(selectFilteredBooks(state)).toEqual(getBooks())
  })

  test.each([
    'ficcion',
    'fantasia',
    'ciencia-ficcion',
    'misterio',
    'historia',
    'desarrollo-personal',
  ])('filtra correctamente el genero %s', (genre) => {
    const store = createLoadedStore()

    store.dispatch(setSelectedGenre(genre))

    const result = selectFilteredBooks(store.getState())

    expect(result).toEqual(getBooks(genre))
    expect(result).toHaveLength(6)

    expect(
      result.every(book => book.genreId === genre),
    ).toBe(true)
  })

  test('devuelve una lista vacia para generos inexistentes', () => {
    const store = createLoadedStore()

    store.dispatch(setSelectedGenre('inexistente'))

    expect(
      selectFilteredBooks(store.getState()),
    ).toEqual([])
  })

  test('limita a diez libros por genero sin modificar el estado', () => {
    const initial = createAppStore().getState()
    const original = getBooks()[0]

    const items = Array.from(
      { length: 15 },
      (_, index) => ({
        ...original,
        id: `test-${index}`,
      }),
    )

    const store = createAppStore({
      ...initial,
      books: {
        ...initial.books,
        items,
      },
    })

    const state = store.getState()
    const result = selectFilteredBooks(state)

    expect(result).toHaveLength(10)
    expect(result).toEqual(items.slice(0, 10))
    expect(state.books.items).toHaveLength(15)
  })

  test('aplica el limite de manera independiente por genero', () => {
    const initial = createAppStore().getState()

    const items = ['fantasia', 'historia'].flatMap(
      genreId => Array.from(
        { length: 12 },
        (_, index) => ({
          id: `${genreId}-${index}`,
          genreId,
        }),
      ),
    )

    const store = createAppStore({
      ...initial,
      books: {
        ...initial.books,
        items,
      },
    })

    const result = selectFilteredBooks(store.getState())

    expect(result).toHaveLength(20)

    expect(
      result.filter(book => book.genreId === 'fantasia'),
    ).toHaveLength(10)

    expect(
      result.filter(book => book.genreId === 'historia'),
    ).toHaveLength(10)
  })

  test('reutiliza el resultado cuando no cambian sus entradas', () => {
    const store = createLoadedStore()
    const state = store.getState()

    const first = selectFilteredBooks(state)
    const second = selectFilteredBooks(state)

    expect(second).toBe(first)
  })

  test('recalcula el resultado al cambiar el genero', () => {
    const store = createLoadedStore()

    const first = selectFilteredBooks(store.getState())

    store.dispatch(setSelectedGenre('fantasia'))

    const second = selectFilteredBooks(store.getState())

    expect(second).not.toBe(first)
    expect(first).toHaveLength(36)
    expect(second).toHaveLength(6)
  })
})

describe('Selector de estadisticas bibliotecarias', () => {
  test('devuelve indicadores en cero para el estado inicial', () => {
    expect(
      selectStatistics(createAppStore().getState()),
    ).toEqual({
      totalBooks: 0,
      totalUsers: 0,
      totalCopies: 0,
      availableCopies: 0,
      loanedCopies: 0,
      totalLoans: 0,
    })
  })

  test('calcula correctamente los seis indicadores', () => {
    const state = createLoadedStore().getState()

    expect(selectStatistics(state)).toEqual({
      totalBooks: 36,
      totalUsers: 12,
      totalCopies: 143,
      availableCopies: 125,
      loanedCopies: 18,
      totalLoans: 24,
    })
  })

  test('mantiene la consistencia de los ejemplares', () => {
    const statistics = selectStatistics(
      createLoadedStore().getState(),
    )

    expect(
      statistics.availableCopies + statistics.loanedCopies,
    ).toBe(statistics.totalCopies)
  })

  test('no modifica las estadisticas al filtrar por genero', () => {
    const store = createLoadedStore()

    const first = selectStatistics(store.getState())

    store.dispatch(setSelectedGenre('historia'))

    const second = selectStatistics(store.getState())

    expect(second).toBe(first)
    expect(second.totalBooks).toBe(36)
  })

  test('actualiza indicadores despues de cargar ambas APIs', async () => {
    const store = createAppStore()

    await Promise.all([
      store.dispatch(loadCatalog()),
      store.dispatch(loadUsers()),
    ])

    expect(selectStatistics(store.getState())).toEqual({
      totalBooks: 36,
      totalUsers: 12,
      totalCopies: 143,
      availableCopies: 125,
      loanedCopies: 18,
      totalLoans: 24,
    })
  })
})
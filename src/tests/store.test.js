import { describe, test, expect } from '@jest/globals'

import {
  createAppStore,
  store,
} from '../store/store.js'

import {
  setSelectedGenre,
} from '../store/slices/booksSlice.js'

describe('Store de Redux Toolkit', () => {
  test('exporta una instancia funcional del store', () => {
    expect(typeof store.dispatch).toBe('function')
    expect(typeof store.getState).toBe('function')
    expect(typeof store.subscribe).toBe('function')
  })

  test('inicializa correctamente ambos reducers', () => {
    const appStore = createAppStore()

    expect(appStore.getState()).toEqual({
      books: {
        items: [],
        genres: [],
        selectedGenre: '',
        status: 'idle',
        error: null,
      },
      users: {
        items: [],
        status: 'idle',
        error: null,
      },
    })
  })

  test('acepta un estado precargado', () => {
    const initialState = createAppStore().getState()

    const appStore = createAppStore({
      ...initialState,
      books: {
        ...initialState.books,
        selectedGenre: 'fantasia',
      },
    })

    expect(
      appStore.getState().books.selectedGenre,
    ).toBe('fantasia')
  })

  test('mantiene independientes las instancias del store', () => {
    const first = createAppStore()
    const second = createAppStore()

    first.dispatch(setSelectedGenre('historia'))

    expect(
      first.getState().books.selectedGenre,
    ).toBe('historia')

    expect(
      second.getState().books.selectedGenre,
    ).toBe('')
  })

  test('permite suscribirse a cambios de estado', () => {
    const appStore = createAppStore()
    const changes = []

    const unsubscribe = appStore.subscribe(() => {
      changes.push(
        appStore.getState().books.selectedGenre,
      )
    })

    appStore.dispatch(setSelectedGenre('fantasia'))
    unsubscribe()
    appStore.dispatch(setSelectedGenre('historia'))

    expect(changes).toEqual(['fantasia'])
  })
})
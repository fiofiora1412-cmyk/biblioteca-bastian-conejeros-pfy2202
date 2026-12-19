import { configureStore } from '@reduxjs/toolkit'
import booksReducer from './slices/booksSlice.js'
import usersReducer from './slices/usersSlice.js'

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      books: booksReducer,
      users: usersReducer,
    },
    preloadedState,
  })
}

export const store = createAppStore()
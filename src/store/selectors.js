import { createSelector } from '@reduxjs/toolkit'

export const selectBooks = (state) => state.books.items
export const selectGenres = (state) => state.books.genres
export const selectUsers = (state) => state.users.items
export const selectSelectedGenre = (state) => state.books.selectedGenre

export const selectFilteredBooks = createSelector(
  [selectBooks, selectSelectedGenre],
  (books, genre) => {
    const counts = new Map()

    return books.filter((book) => {
      if (genre && book.genreId !== genre) {
        return false
      }

      const count = counts.get(book.genreId) || 0

      if (count >= 10) {
        return false
      }

      counts.set(book.genreId, count + 1)
      return true
    })
  },
)

export const selectStatistics = createSelector(
  [selectBooks, selectUsers],
  (books, users) => ({
    totalBooks: books.length,
    totalUsers: users.length,
    totalCopies: books.reduce(
      (sum, book) => sum + book.totalCopies, 0,
    ),
    availableCopies: books.reduce(
      (sum, book) => sum + book.availableCopies, 0,
    ),
    loanedCopies: books.reduce(
      (sum, book) => sum + book.loanedCopies, 0,
    ),
    totalLoans: users.reduce(
      (sum, user) => sum + user.loans.length, 0,
    ),
  }),
)
import { books, genres, users, loans } from './libraryData.js'

export function getGenres() {
  return genres
}

export function enrichBook(book) {
  const activeLoans = loans.filter(
    (loan) => loan.bookId === book.id && loan.status === 'active',
  )

  return {
    ...book,
    genre: genres.find((genre) => genre.id === book.genreId)?.name,
    loanedCopies: activeLoans.length,
    availableCopies: book.totalCopies - activeLoans.length,
    borrowers: activeLoans.map((loan) => ({
      id: loan.userId,
      name: users.find((user) => user.id === loan.userId).name,
    })),
  }
}

export function getBooks(genreId) {
  const filtered = genreId
    ? books.filter((book) => book.genreId === genreId)
    : books

  return filtered.map(enrichBook)
}

export function getBookById(id) {
  const book = books.find((item) => item.id === id)

  return book ? enrichBook(book) : null
}

export function getUsersWithLoans() {
  return users.map((user) => ({
    ...user,
    loans: loans
      .filter((loan) => loan.userId === user.id)
      .map((loan) => ({
        ...loan,
        book: getBookById(loan.bookId),
      })),
  }))
}
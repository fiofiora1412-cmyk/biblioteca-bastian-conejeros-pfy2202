import { createDataError } from './apiError.js'

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0
}

export function isGenre(genre) {
  return Boolean(
    genre &&
    isText(genre.id) &&
    isText(genre.name),
  )
}

export function isBook(book) {
  return Boolean(
    book &&
    isText(book.id) &&
    isText(book.title) &&
    isText(book.author) &&
    isText(book.isbn) &&
    isText(book.genreId) &&
    isText(book.genre) &&
    Number.isInteger(book.totalCopies) &&
    Number.isInteger(book.availableCopies) &&
    Number.isInteger(book.loanedCopies) &&
    book.availableCopies >= 0 &&
    book.loanedCopies >= 0 &&
    book.availableCopies + book.loanedCopies === book.totalCopies &&
    Array.isArray(book.borrowers) &&
    book.borrowers.length === book.loanedCopies &&
    book.borrowers.every(
      (borrower) => borrower && isText(borrower.id) && isText(borrower.name),
    ),
  )
}

export function isLoan(loan) {
  return Boolean(
    loan &&
    isText(loan.id) &&
    isText(loan.loanDate) &&
    isText(loan.dueDate) &&
    ['active', 'returned'].includes(loan.status) &&
    (
      loan.status === 'returned'
        ? isText(loan.returnDate)
        : loan.returnDate === null
    ) &&
    loan.book &&
    isText(loan.book.id) &&
    isText(loan.book.title) &&
    isText(loan.book.author) &&
    isText(loan.book.isbn),
  )
}

export function isUser(user) {
  return Boolean(
    user &&
    isText(user.id) &&
    isText(user.name) &&
    Array.isArray(user.loans) &&
    user.loans.every(isLoan),
  )
}

export function validateList(data, validator) {
  if (!Array.isArray(data) || !data.every(validator)) {
    throw createDataError()
  }

  return data
}

export function validateItem(data, validator) {
  if (!validator(data)) {
    throw createDataError()
  }

  return data
}
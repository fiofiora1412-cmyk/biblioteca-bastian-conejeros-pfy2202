/**
 * @jest-environment ./src/tests/domEnvironment.cjs
 */

import { describe, test, expect } from '@jest/globals'
import '@testing-library/jest-dom/jest-globals'
import { render, screen, within } from '@testing-library/react'

import AvailabilityBadge from '../components/books/AvailabilityBadge.jsx'
import BookCard from '../components/books/BookCard.jsx'
import BookCover from '../components/books/BookCover.jsx'

import { renderWithProviders } from './renderWithProviders.jsx'
import { isBook } from '../services/validators.js'

const book = {
  id: 'book-test',
  title: 'Libro de prueba',
  author: 'Autor de prueba',
  genre: 'Fantasía',
  genreId: 'fantasia',
  isbn: '9780000000001',
  totalCopies: 5,
  availableCopies: 3,
  loanedCopies: 2,
  borrowers: [
    { id: 'user-test-1', name: 'Lector de prueba 1' },
    { id: 'user-test-2', name: 'Lector de prueba 2' },
  ],
}

describe('AvailabilityBadge', () => {
  test.each([1, 3, 10])(
    'indica disponibilidad con %i ejemplares',
    (availableCopies) => {
      render(
        <AvailabilityBadge availableCopies={availableCopies} />,
      )

      expect(
        screen.getByText('Disponible'),
      ).toBeInTheDocument()
    },
  )

  test('indica ausencia de ejemplares disponibles', () => {
    render(<AvailabilityBadge availableCopies={0} />)

    expect(
      screen.getByText('Sin disponibilidad'),
    ).toBeInTheDocument()
  })
})

describe('BookCover', () => {
  test.each([
    ['ficcion', 'from-emerald-950'],
    ['fantasia', 'from-violet-950'],
    ['ciencia-ficcion', 'from-slate-950'],
    ['misterio', 'from-zinc-950'],
    ['historia', 'from-amber-950'],
    ['desarrollo-personal', 'from-teal-950'],
    ['desconocido', 'from-library-900'],
  ])(
    'utiliza la identidad visual del genero %s',
    (genreId, expectedClass) => {
      const { container } = render(
        <BookCover book={{ ...book, genreId }} />,
      )

      expect(container.firstElementChild).toHaveClass(
        expectedClass,
      )

      expect(container.firstElementChild).toHaveAttribute(
        'aria-hidden',
        'true',
      )

      expect(container.firstElementChild).toHaveTextContent(
        book.title,
      )

      expect(container.firstElementChild).toHaveTextContent(
        book.author,
      )
    },
  )
})

describe('Contrato de datos BookCard', () => {
  test('el fixture principal cumple el contrato bibliografico', () => {
    expect(isBook(book)).toBe(true)
  })

  test('el fixture agotado mantiene la coherencia de prestamos', () => {
    const exhaustedBook = {
      ...book,
      availableCopies: 0,
      loanedCopies: 5,
      borrowers: Array.from({ length: 5 }, (_, index) => ({
        id: `user-test-${index + 1}`,
        name: `Lector de prueba ${index + 1}`,
      })),
    }

    expect(isBook(exhaustedBook)).toBe(true)
  })
})

describe('BookCard', () => {
  test('presenta informacion bibliografica y disponibilidad', () => {
    renderWithProviders(<BookCard book={book} />)

    const card = within(screen.getByRole('article'))

    expect(
      card.getByRole('heading', { name: book.title }),
    ).toBeInTheDocument()

    expect(card.getByText(book.genre)).toBeInTheDocument()

    expect(
      card.getByText('3 de 5 ejemplares'),
    ).toBeInTheDocument()

    expect(card.getByText('Disponible')).toBeInTheDocument()
  })

  test('incluye un enlace accesible al detalle', () => {
    renderWithProviders(<BookCard book={book} />)

    expect(
      screen.getByRole('link', {
        name: `Ver detalle de ${book.title}`,
      }),
    ).toHaveAttribute('href', '/catalogo/book-test')
  })

  test('representa correctamente un libro agotado', () => {
    renderWithProviders(
      <BookCard
        book={{
          ...book,
          availableCopies: 0,
          loanedCopies: 5,
          borrowers: Array.from({ length: 5 }, (_, index) => ({
            id: `user-test-${index + 1}`,
            name: `Lector de prueba ${index + 1}`,
          })),
        }}
      />,
    )

    expect(
      screen.getByText('Sin disponibilidad'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('0 de 5 ejemplares'),
    ).toBeInTheDocument()
  })
})

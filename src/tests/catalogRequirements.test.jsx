/**
 * @jest-environment ./src/tests/domEnvironment.cjs
 */

import '@testing-library/jest-dom/jest-globals'

import {
  describe,
  test,
  expect,
  afterEach,
} from '@jest/globals'

import {
  render,
  screen,
  within,
  cleanup,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'

import App from '../App.jsx'
import BookCard from '../components/books/BookCard.jsx'
import { createAppStore } from '../store/store.js'
import { renderWithProviders } from './renderWithProviders.jsx'
import { getBooks } from '../mocks/data/libraryRepository.js'

const books = getBooks()

const borrowedBook = books.find(
  (book) => book.borrowers.length > 0,
)

const unborrowedBook = books.find(
  (book) => book.borrowers.length === 0,
)

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/#/')
})

function renderCard(book) {
  renderWithProviders(<BookCard book={book} />)

  return within(screen.getByRole('article'))
}

describe('Requisitos oficiales del catalogo', () => {
  test('presenta titulo, autor e ISBN en la tarjeta', () => {
    const card = renderCard(borrowedBook)

    expect(
      card.getByRole('heading', {
        level: 2,
        name: borrowedBook.title,
      }),
    ).toBeInTheDocument()

    expect(
      card.getByText(
        (text, element) =>
          text === borrowedBook.author &&
          !element.closest('[aria-hidden="true"]'),
      ),
    ).toBeInTheDocument()

    expect(
      card.getByText(borrowedBook.isbn),
    ).toBeInTheDocument()
  })

  test('presenta cantidades exactas de ejemplares', () => {
    const card = renderCard(borrowedBook)

    const indicators = card.getByLabelText(
      'Disponibilidad de ejemplares',
    )

    const expected = [
      ['Totales', borrowedBook.totalCopies],
      ['Disponibles', borrowedBook.availableCopies],
      ['Prestados', borrowedBook.loanedCopies],
    ]

    for (const [label, value] of expected) {
      expect(
        within(indicators).getByText(label).nextElementSibling,
      ).toHaveTextContent(new RegExp(`^${value}$`))
    }
  })

  test('presenta todos los usuarios con prestamos activos', () => {
    const card = renderCard(borrowedBook)

    const borrowers = within(
      card.getByRole('region', {
        name: 'Usuarios con préstamos activos',
      }),
    )

    expect(
      borrowers.getAllByRole('link'),
    ).toHaveLength(borrowedBook.borrowers.length)

    for (const borrower of borrowedBook.borrowers) {
      expect(
        borrowers.getByRole('link', {
          name: borrower.name,
        }),
      ).toHaveAttribute(
        'href',
        `/usuarios/${borrower.id}`,
      )
    }
  })

  test('informa explicitamente cuando no existen prestamos activos', () => {
    const card = renderCard(unborrowedBook)

    expect(
      card.getByText('Sin préstamos activos'),
    ).toBeInTheDocument()

    expect(
      card.getByText('Prestados').nextElementSibling,
    ).toHaveTextContent(/^0$/)

    const borrowers = within(
      card.getByRole('region', {
        name: 'Usuarios con préstamos activos',
      }),
    )

    expect(
      borrowers.queryByRole('link'),
    ).not.toBeInTheDocument()
  })

  test('conserva el acceso al detalle bibliografico', () => {
    const card = renderCard(borrowedBook)

    expect(
      card.getByRole('link', {
        name: `Ver detalle de ${borrowedBook.title}`,
      }),
    ).toHaveAttribute(
      'href',
      `/catalogo/${borrowedBook.id}`,
    )
  })

  test('permite acceder al historial desde la tarjeta del catalogo', async () => {
    const user = userEvent.setup()
    const borrower = borrowedBook.borrowers[0]

    window.history.replaceState(null, '', '/#/catalogo')

    render(
      <Provider store={createAppStore()}>
        <App />
      </Provider>,
    )

    const detailLink = await screen.findByRole('link', {
      name: `Ver detalle de ${borrowedBook.title}`,
    })

    const card = within(detailLink.closest('article'))

    await user.click(
      card.getByRole('link', {
        name: borrower.name,
      }),
    )

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: borrower.name,
      }),
    ).toBeInTheDocument()

    expect(window.location.hash).toBe(
      `#/usuarios/${borrower.id}`,
    )
  })
})



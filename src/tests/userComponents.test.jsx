/**
 * @jest-environment ./src/tests/domEnvironment.cjs
 */

import { describe, test, expect } from '@jest/globals'
import '@testing-library/jest-dom/jest-globals'
import { render, screen, within } from '@testing-library/react'

import LoanStatus from '../components/users/LoanStatus.jsx'
import LoanTable from '../components/users/LoanTable.jsx'
import UserCard from '../components/users/UserCard.jsx'

import { formatDate } from '../utils/formatDate.js'
import { renderWithProviders } from './renderWithProviders.jsx'

const activeLoan = {
  id: 'loan-1',
  status: 'active',
  loanDate: '2026-11-01',
  dueDate: '2026-11-15',
  returnDate: null,
  book: {
    id: 'book-1',
    title: 'Libro de prueba',
    author: 'Autor de prueba',
    isbn: '9780000000001',
  },
}

const returnedLoan = {
  ...activeLoan,
  id: 'loan-2',
  status: 'returned',
  returnDate: '2026-11-12',
  book: {
    ...activeLoan.book,
    id: 'book-2',
    title: 'Segundo libro',
  },
}

const reader = {
  id: 'user-test',
  name: 'Lector de prueba',
  loans: [activeLoan, returnedLoan],
}

describe('LoanStatus', () => {
  test('representa un prestamo activo', () => {
    render(<LoanStatus status="active" />)

    expect(
      screen.getByText('Préstamo activo'),
    ).toBeInTheDocument()
  })

  test('representa un prestamo devuelto', () => {
    render(<LoanStatus status="returned" />)

    expect(
      screen.getByText('Devuelto'),
    ).toBeInTheDocument()
  })
})

describe('LoanTable', () => {
  test('presenta un estado vacio sin prestamos', () => {
    renderWithProviders(<LoanTable loans={[]} />)

    expect(
      screen.getByRole('heading', { name: 'Sin préstamos' }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('table'),
    ).not.toBeInTheDocument()
  })

  test('presenta una tabla con encabezados accesibles', () => {
    renderWithProviders(
      <LoanTable loans={[activeLoan, returnedLoan]} />,
    )

    const table = screen.getByRole('table', {
      name: 'Historial de préstamos bibliotecarios',
    })

    expect(
      within(table).getAllByRole('columnheader'),
    ).toHaveLength(6)

    expect(
      within(table).getAllByRole('row'),
    ).toHaveLength(3)
  })

  test('presenta fechas, ISBN y estados de los prestamos', () => {
    renderWithProviders(
      <LoanTable loans={[activeLoan, returnedLoan]} />,
    )

    const rows = screen.getAllByRole('row')
    const active = within(rows[1])
    const returned = within(rows[2])

    expect(
      active.getByText(activeLoan.book.isbn),
    ).toBeInTheDocument()

    expect(
      active.getByText(formatDate(activeLoan.loanDate)),
    ).toBeInTheDocument()

    expect(
      active.getByText(formatDate(activeLoan.dueDate)),
    ).toBeInTheDocument()

    expect(
      active.getByText(formatDate(null)),
    ).toBeInTheDocument()

    expect(
      active.getByText('Préstamo activo'),
    ).toBeInTheDocument()

    expect(
      returned.getByText(formatDate(returnedLoan.returnDate)),
    ).toBeInTheDocument()

    expect(
      returned.getByText('Devuelto'),
    ).toBeInTheDocument()
  })

  test('enlaza cada prestamo con su libro', () => {
    renderWithProviders(
      <LoanTable loans={[activeLoan, returnedLoan]} />,
    )

    expect(
      screen.getByRole('link', { name: 'Libro de prueba' }),
    ).toHaveAttribute('href', '/catalogo/book-1')

    expect(
      screen.getByRole('link', { name: 'Segundo libro' }),
    ).toHaveAttribute('href', '/catalogo/book-2')
  })
})

describe('UserCard', () => {
  test('presenta el nombre e identificador del lector', () => {
    renderWithProviders(<UserCard user={reader} />)

    expect(
      screen.getByRole('heading', { name: reader.name }),
    ).toBeInTheDocument()

    expect(
      screen.getByText('USER-TEST'),
    ).toBeInTheDocument()
  })

  test('calcula prestamos totales y activos', () => {
    renderWithProviders(<UserCard user={reader} />)

    expect(
      screen.getByText('Préstamos totales').nextElementSibling,
    ).toHaveTextContent('2')

    expect(
      screen.getByText('Préstamos activos').nextElementSibling,
    ).toHaveTextContent('1')
  })

  test('representa un usuario sin prestamos', () => {
    renderWithProviders(
      <UserCard user={{ ...reader, loans: [] }} />,
    )

    expect(
      screen.getByText('Préstamos totales').nextElementSibling,
    ).toHaveTextContent('0')

    expect(
      screen.getByText('Préstamos activos').nextElementSibling,
    ).toHaveTextContent('0')
  })

  test('incluye un enlace accesible al historial', () => {
    renderWithProviders(<UserCard user={reader} />)

    expect(
      screen.getByRole('link', {
        name: `Ver préstamos de ${reader.name}`,
      }),
    ).toHaveAttribute('href', '/usuarios/user-test')
  })
})
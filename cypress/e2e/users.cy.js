import {
  getUsersWithLoans,
} from '../../src/mocks/data/libraryRepository.js'

import { normalizeText } from '../../src/utils/normalizeText.js'

const readers = getUsersWithLoans()

const readerLinks = 'a[aria-label^="Ver préstamos de "]'
const searchInput = 'input[type="search"]'

describe('Usuarios y prestamos', () => {
  beforeEach(() => {
    cy.visit('/#/usuarios')

    cy.get(readerLinks).should('have.length', 12)
  })

  it('presenta los doce lectores y sus indicadores', () => {
    cy.contains('h1', 'Usuarios y préstamos')
      .should('be.visible')

    cy.contains('12 usuarios encontrados')
      .should('be.visible')

    for (const reader of readers) {
      cy.get(`a[href="#/usuarios/${reader.id}"]`)
        .should('exist')
    }

    cy.contains('Préstamos totales').should('exist')
    cy.contains('Préstamos activos').should('exist')
  })

  it('permite buscar usuarios por nombre e identificador parcial', () => {
    const reader = readers[0]

    for (const query of [
      reader.name,
      reader.id.toUpperCase(),
    ]) {
      const expected = readers.filter((item) =>
        normalizeText(`${item.name} ${item.id}`)
          .includes(normalizeText(query)),
      )

      cy.get(searchInput).clear().type(query)

      cy.get(readerLinks)
        .should('have.length', expected.length)

      for (const item of expected) {
        cy.get(`a[href="#/usuarios/${item.id}"]`)
          .should('exist')
      }
    }

    cy.get(searchInput)
      .clear()
      .type('usuario-inexistente-999')

    cy.get(readerLinks).should('not.exist')

    cy.contains('No hay usuarios que coincidan con la búsqueda.')
      .should('be.visible')

    cy.get(searchInput).clear()

    cy.get(readerLinks).should('have.length', 12)
  })

  it('permite consultar y filtrar el historial de prestamos', () => {
    const reader = readers.find((item) =>
      item.loans.some((loan) => loan.status === 'active'),
    )

    const active = reader.loans.filter(
      (loan) => loan.status === 'active',
    )

    const returned = reader.loans.filter(
      (loan) => loan.status === 'returned',
    )

    cy.get(`a[href="#/usuarios/${reader.id}"]`).click()

    cy.contains('h1', reader.name).should('be.visible')

    cy.get('table tbody tr')
      .should('have.length', reader.loans.length)

    cy.get('select').select('active')

    cy.get('table tbody tr')
      .should('have.length', active.length)

    cy.get('select').select('returned')

    if (returned.length > 0) {
      cy.get('table tbody tr')
        .should('have.length', returned.length)
    } else {
      cy.contains('Sin préstamos').should('be.visible')
      cy.get('table').should('not.exist')
    }

    cy.get('select').select('all')

    cy.get('table tbody tr')
      .should('have.length', reader.loans.length)
  })
})
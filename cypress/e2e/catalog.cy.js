import {
  getBooks,
  getGenres,
} from '../../src/mocks/data/libraryRepository.js'

import { normalizeText } from '../../src/utils/normalizeText.js'

const books = getBooks()
const genres = getGenres()

const bookLinks = 'a[aria-label^="Ver detalle de "]'
const searchInput = 'input[type="search"]'

describe('Catalogo bibliografico', () => {
  beforeEach(() => {
    cy.visit('/#/catalogo')

    cy.get(bookLinks).should('have.length', 36)
  })

  it('presenta los 36 libros y permite filtrar por genero', () => {
    cy.contains('h1', 'Catálogo bibliográfico')
      .should('be.visible')

    cy.contains('36 libros encontrados')
      .should('be.visible')

    for (const genre of genres) {
      cy.get('select').select(genre.id)

      cy.get(bookLinks)
        .should('have.length', getBooks(genre.id).length)

      cy.location('hash')
        .should('eq', `#/catalogo?genero=${genre.id}`)
    }

    cy.get('select').select('')

    cy.get(bookLinks).should('have.length', 36)
  })

  it('permite buscar por titulo, autor e ISBN', () => {
    const book = books[0]

    for (const query of [book.title, book.author, book.isbn]) {
      const expected = books.filter((item) =>
        normalizeText(
          `${item.title} ${item.author} ${item.isbn}`,
        ).includes(normalizeText(query)),
      )

      cy.get(searchInput).clear().type(query)

      cy.get(bookLinks)
        .should('have.length', expected.length)

      for (const item of expected) {
        cy.get(`a[href="#/catalogo/${item.id}"]`)
          .should('exist')
      }
    }
  })

  it('combina filtros, presenta estados vacios y restablece el catalogo', () => {
    const book = books[0]

    cy.get('select').select(book.genreId)

    cy.get(searchInput).type(book.isbn)

    cy.get(bookLinks).should('have.length', 1)

    cy.get(searchInput)
      .clear()
      .type('libro-inexistente-999')

    cy.get(bookLinks).should('not.exist')

    cy.contains('No se encontraron resultados')
      .should('be.visible')

    cy.contains('button', 'Limpiar filtros').click()

    cy.get(searchInput).should('have.value', '')
    cy.get('select').should('have.value', '')
    cy.get(bookLinks).should('have.length', 36)

    cy.location('hash').should('eq', '#/catalogo')
  })

  it('presenta la informacion y disponibilidad de un libro', () => {
    const book = books[0]

    cy.get(`a[href="#/catalogo/${book.id}"]`).click()

    cy.location('hash')
      .should('eq', `#/catalogo/${book.id}`)

    cy.contains('h1', book.title).should('be.visible')

    cy.contains(book.author).should('be.visible')
    cy.contains(book.isbn).should('be.visible')

    cy.contains('h2', 'Usuarios con préstamos activos')
      .should('be.visible')

    cy.contains('a', 'Volver al catálogo').click()

    cy.get(bookLinks).should('have.length', 36)
  })

  it('navega desde un libro hasta su prestatario', () => {
    const book = books.find(
      (item) => item.borrowers.length > 0,
    )

    const borrower = book.borrowers[0]

    cy.get(`a[href="#/catalogo/${book.id}"]`).click()

    cy.contains('h1', book.title).should('be.visible')

    cy.get(`a[href="#/usuarios/${borrower.id}"]`)
      .should('contain.text', borrower.name)
      .click()

    cy.location('hash')
      .should('eq', `#/usuarios/${borrower.id}`)

    cy.contains('h1', borrower.name).should('be.visible')

    cy.contains('h2', 'Historial de préstamos')
      .should('be.visible')
  })
})
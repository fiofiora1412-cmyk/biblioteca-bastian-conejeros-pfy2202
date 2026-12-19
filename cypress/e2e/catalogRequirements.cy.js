import { getBooks } from '../../src/mocks/data/libraryRepository.js'

const books = getBooks()

const borrowedBook = books.find(
  (book) => book.borrowers.length > 0,
)

const unborrowedBook = books.find(
  (book) => book.borrowers.length === 0,
)

function getCard(book) {
  return cy
    .get(`a[aria-label="Ver detalle de ${book.title}"]`)
    .closest('article')
}

describe('Cumplimiento de requisitos oficiales del catalogo', () => {
  beforeEach(() => {
    cy.visit('/#/catalogo')
    cy.get('article').should('have.length', books.length)
  })

  it('muestra los datos bibliograficos y las cantidades exactas', () => {
    getCard(borrowedBook).within(() => {
      cy.contains('h2', borrowedBook.title)
        .should('be.visible')

      cy.contains('p', borrowedBook.author)
        .should('exist')

      cy.contains('span', borrowedBook.isbn)
        .should('be.visible')

      cy.get('[aria-label="Disponibilidad de ejemplares"]')
        .within(() => {
          cy.contains('dt', 'Totales')
            .next('dd')
            .should('have.text', String(borrowedBook.totalCopies))

          cy.contains('dt', 'Disponibles')
            .next('dd')
            .should('have.text', String(borrowedBook.availableCopies))

          cy.contains('dt', 'Prestados')
            .next('dd')
            .should('have.text', String(borrowedBook.loanedCopies))
        })
    })
  })

  it('muestra los lectores activos y permite consultar su historial', () => {
    getCard(borrowedBook)
      .find('[aria-label="Usuarios con préstamos activos"]')
      .within(() => {
        cy.get('a')
          .should('have.length', borrowedBook.borrowers.length)

        borrowedBook.borrowers.forEach((borrower) => {
          cy.contains('a', borrower.name)
            .should('have.attr', 'href', `#/usuarios/${borrower.id}`)
        })
      })

    const borrower = borrowedBook.borrowers[0]

    getCard(borrowedBook)
      .find('[aria-label="Usuarios con préstamos activos"]')
      .contains('a', borrower.name)
      .click()

    cy.location('hash')
      .should('eq', `#/usuarios/${borrower.id}`)

    cy.contains('h1', borrower.name)
      .should('be.visible')
  })

  it('informa cuando un libro no tiene prestamos activos', () => {
    getCard(unborrowedBook).within(() => {
      cy.contains('Sin préstamos activos')
        .should('be.visible')

      cy.contains('dt', 'Prestados')
        .next('dd')
        .should('have.text', '0')

      cy.get('[aria-label="Usuarios con préstamos activos"]')
        .find('a')
        .should('not.exist')
    })
  })

  it('mantiene la informacion obligatoria en una pantalla movil', () => {
    cy.viewport(375, 812)

    cy.get('input[type="search"]')
      .clear()
      .type(borrowedBook.isbn)

    cy.get('article').should('have.length', 1)

    getCard(borrowedBook).within(() => {
      cy.contains('h2', borrowedBook.title)
        .should('be.visible')

      cy.contains('span', borrowedBook.isbn)
        .should('be.visible')

      cy.get('[aria-label="Disponibilidad de ejemplares"]')
        .should('be.visible')

      cy.get('[aria-label="Usuarios con préstamos activos"]')
        .should('be.visible')
    })

    cy.document().should((document) => {
      expect(document.documentElement.scrollWidth)
        .to.be.at.most(document.documentElement.clientWidth + 1)
    })
  })
})

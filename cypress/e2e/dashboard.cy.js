import { getGenres } from '../../src/mocks/data/libraryRepository.js'

describe('Dashboard y navegacion', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('presenta los seis indicadores bibliotecarios correctos', () => {
    const indicators = [
      ['Libros', '36'],
      ['Ejemplares', '143'],
      ['Disponibles', '125'],
      ['Prestados', '18'],
      ['Usuarios registrados', '12'],
      ['Préstamos registrados', '24'],
    ]

    for (const [label, value] of indicators) {
      cy.contains('article', label).within(() => {
        cy.contains(new RegExp(`^${value}$`))
          .should('be.visible')
      })
    }
  })

  it('permite explorar los seis generos literarios', () => {
    const genres = getGenres()

    for (const genre of genres) {
      cy.get(`a[href="#/catalogo?genero=${genre.id}"]`)
        .should('contain.text', genre.name)
    }

    cy.get(`a[href="#/catalogo?genero=${genres[0].id}"]`)
      .click()

    cy.location('hash')
      .should('eq', `#/catalogo?genero=${genres[0].id}`)

    cy.contains('h1', 'Catálogo bibliográfico')
      .should('be.visible')

    cy.get('select').should('have.value', genres[0].id)

    cy.get('a[aria-label^="Ver detalle de "]')
      .should('have.length', 6)
  })

  it('permite navegar mediante el menu movil', () => {
    cy.viewport(390, 844)

    cy.get('button[aria-label="Abrir menú"]')
      .should('be.visible')
      .click()

    cy.get('button[aria-label="Cerrar menú"]')
      .should('have.attr', 'aria-expanded', 'true')

    cy.get('nav[aria-label="Navegación principal"]')
      .should('be.visible')
      .contains('a', 'Catálogo')
      .click()

    cy.location('hash').should('eq', '#/catalogo')

    cy.contains('h1', 'Catálogo bibliográfico')
      .should('be.visible')

    cy.get('button[aria-label="Abrir menú"]')
      .should('have.attr', 'aria-expanded', 'false')
  })
})
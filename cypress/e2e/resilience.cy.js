import { http, HttpResponse } from 'msw'

function openDashboard() {
  cy.visit('/')

  cy.contains('h1', 'Cada libro abre un nuevo mundo.')
    .should('be.visible')

  cy.get('[aria-label="Resumen del catálogo"]')
    .should('contain.text', '36')

  cy.get('[aria-label="Resumen de usuarios"]')
    .should('contain.text', '12')
}

function configureWorker(handler) {
  cy.window()
    .its('__libraryWorker')
    .should('exist')
    .then((worker) => {
      worker.use(handler)
    })
}

function resetWorker() {
  cy.window()
    .its('__libraryWorker')
    .then((worker) => {
      worker.resetHandlers()
    })
}

describe('Resiliencia de la biblioteca', () => {
  it('gestiona un error HTTP 500 y recupera el detalle bibliografico', () => {
    openDashboard()

    configureWorker(
      http.get('*/api/books/:id', () =>
        HttpResponse.json(
          { message: 'Error simulado E2E' },
          { status: 500 },
        ),
      ),
    )

    cy.contains('a', 'Explorar catálogo').click()

    cy.get('a[aria-label^="Ver detalle de "]')
      .should('have.length', 36)
      .first()
      .click()

    cy.get('[role="alert"]')
      .should(
        'contain.text',
        'El servicio no está disponible temporalmente.',
      )

    resetWorker()

    cy.contains('button', 'Reintentar').click()

    cy.contains('h2', 'Usuarios con préstamos activos')
      .should('be.visible')

    cy.get('[role="alert"]').should('not.exist')
  })

  it('gestiona un error GraphQL y recupera el listado de lectores', () => {
    cy.visit('/#/catalogo')

    cy.get('a[aria-label^="Ver detalle de "]')
      .should('have.length', 36)

    configureWorker(
      http.post('*/graphql', () =>
        HttpResponse.json({
          errors: [
            { message: 'Error GraphQL simulado E2E' },
          ],
        }),
      ),
    )

    cy.get('nav[aria-label="Navegación principal"]')
      .contains('a', 'Usuarios y préstamos')
      .click()

    cy.get('[role="alert"]')
      .should(
        'contain.text',
        'No fue posible consultar los usuarios y préstamos.',
      )

    resetWorker()

    cy.contains('button', 'Reintentar').click()

    cy.get('a[aria-label^="Ver préstamos de "]')
      .should('have.length', 12)

    cy.get('[role="alert"]').should('not.exist')
  })

  it('presenta una pagina 404 y permite regresar al inicio', () => {
    cy.visit('/#/ruta-inexistente-999')

    cy.contains('h1', 'Página no encontrada')
      .should('be.visible')

    cy.contains('main', '404').should('be.visible')

    cy.contains('a', 'Volver al inicio').click()

    cy.location('hash').should('eq', '#/')

    cy.contains('h1', 'Cada libro abre un nuevo mundo.')
      .should('be.visible')
  })
})
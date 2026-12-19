describe('Infraestructura de la biblioteca', () => {
  it('inicia React y el servicio de datos en un navegador real', () => {
    cy.visit('/')

    cy.contains('h1', 'Cada libro abre un nuevo mundo.')
      .should('be.visible')

    cy.get('[aria-label="Resumen del catálogo"]')
      .should('contain.text', '36')

    cy.get('[aria-label="Resumen de usuarios"]')
      .should('contain.text', '12')

    cy.window().should((win) => {
      expect(win.navigator.serviceWorker.controller)
        .not.to.equal(null)
    })

    cy.contains('No pudimos iniciar la biblioteca')
      .should('not.exist')
  })

  it('instrumenta el codigo productivo mediante Istanbul', () => {
    cy.visit('/')

    cy.contains('h1', 'Cada libro abre un nuevo mundo.')
      .should('be.visible')

    cy.window().should((win) => {
      expect(win.__coverage__).to.be.an('object')

      const files = Object.keys(win.__coverage__)

      expect(files.length).to.be.greaterThan(0)

      const normalizedFiles = files.map((file) =>
        file.replace(/\\/g, '/'),
      )

      expect(
        normalizedFiles.some((file) =>
          file.endsWith('/src/main.jsx'),
        ),
      ).to.equal(true)

      expect(
        normalizedFiles.some((file) =>
          file.endsWith('/src/mocks/browser.js'),
        ),
      ).to.equal(true)
    })
  })
})
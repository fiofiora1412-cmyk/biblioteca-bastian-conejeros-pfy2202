const { defineConfig } = require('cypress')
const registerCodeCoverage = require('@cypress/code-coverage/task')

module.exports = defineConfig({
  viewportWidth: 1440,
  viewportHeight: 900,

  defaultCommandTimeout: 10000,
  pageLoadTimeout: 60000,
  requestTimeout: 15000,
  responseTimeout: 30000,

  video: false,
  screenshotOnRunFailure: true,

  retries: {
    runMode: 0,
    openMode: 0,
  },

  e2e: {
    baseUrl: 'http://localhost:5173',

    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',

    testIsolation: true,

    setupNodeEvents(on, config) {
      registerCodeCoverage(on, config)

      return config
    },
  },
})
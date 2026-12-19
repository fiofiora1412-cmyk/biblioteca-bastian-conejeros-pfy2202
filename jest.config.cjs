module.exports = {
  testEnvironment: 'node',

  extensionsToTreatAsEsm: ['.jsx'],

  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest',
  },

  testMatch: [
    '<rootDir>/src/**/*.test.js',
    '<rootDir>/src/**/*.test.jsx',
  ],

  setupFiles: [
    '<rootDir>/src/tests/setupEnvironment.js',
  ],

  setupFilesAfterEnv: [
    '<rootDir>/src/tests/setupTests.js',
  ],

  clearMocks: true,
  restoreMocks: true,

  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/**/*.test.{js,jsx}',
    '!src/tests/**',
    '!src/mocks/data/libraryData.js',
  ],

  coverageDirectory: 'coverage',

  coverageReporters: [
    'text',
    'text-summary',
    'html',
    'lcov',
    'json-summary',
  ],

  coverageThreshold: {
    global: {
      statements: 95,
      branches: 90,
      functions: 95,
      lines: 95,
    },
  },

  testEnvironmentOptions: {
    url: 'http://localhost:5173/',
  },
}
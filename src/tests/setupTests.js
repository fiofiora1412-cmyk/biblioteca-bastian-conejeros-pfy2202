import {
  beforeAll,
  afterEach,
  afterAll,
} from '@jest/globals'

import { server } from '../mocks/server.js'

beforeAll(() => {
  server.listen({
    onUnhandledRequest: 'error',
  })
})

afterEach(() => {
  server.resetHandlers()
})

afterAll(() => {
  server.close()
})
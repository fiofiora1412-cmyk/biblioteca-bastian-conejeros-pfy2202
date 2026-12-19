import {
  TextEncoder,
  TextDecoder,
} from 'node:util'

import {
  ReadableStream,
  WritableStream,
  TransformStream,
} from 'node:stream/web'

const polyfills = {
  TextEncoder,
  TextDecoder,
  ReadableStream,
  WritableStream,
  TransformStream,
}

for (const [name, value] of Object.entries(polyfills)) {
  if (typeof globalThis[name] === 'undefined') {
    Object.defineProperty(globalThis, name, {
      value,
      configurable: true,
      writable: true,
    })
  }
}

process.env.VITE_ENABLE_MOCKS = 'true'
process.env.BASE_URL = '/'
process.env.VITE_API_BASE_URL = 'http://localhost:5173'
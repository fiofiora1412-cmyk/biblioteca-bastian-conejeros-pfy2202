const {
  TestEnvironment,
} = require('jest-environment-jsdom')

const nativeGlobals = {
  fetch: globalThis.fetch,
  Headers: globalThis.Headers,
  Request: globalThis.Request,
  Response: globalThis.Response,
  FormData: globalThis.FormData,
  Blob: globalThis.Blob,
  File: globalThis.File,
  TextEncoder: globalThis.TextEncoder,
  TextDecoder: globalThis.TextDecoder,
  ReadableStream: globalThis.ReadableStream,
  WritableStream: globalThis.WritableStream,
  TransformStream: globalThis.TransformStream,
  BroadcastChannel: globalThis.BroadcastChannel,
  MessageChannel: globalThis.MessageChannel,
  MessagePort: globalThis.MessagePort,
  structuredClone: globalThis.structuredClone,
  setImmediate: globalThis.setImmediate,
  clearImmediate: globalThis.clearImmediate,
}

class DomEnvironment extends TestEnvironment {
  constructor(config, context) {
    super(config, context)

    for (const [name, value] of Object.entries(nativeGlobals)) {
      if (typeof value !== 'undefined') {
        Object.defineProperty(this.global, name, {
          value,
          configurable: true,
          writable: true,
        })
      }
    }
  }

  exportConditions() {
    return ['node', 'node-addons']
  }
}

module.exports = DomEnvironment
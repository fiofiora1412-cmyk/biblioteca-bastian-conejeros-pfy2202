import { describe, test, expect } from '@jest/globals'

import {
  ApiError,
  createHttpError,
  createDataError,
  serializeError,
} from '../services/apiError.js'

describe('ApiError', () => {
  test('conserva codigo, mensaje y estado HTTP', () => {
    const error = new ApiError('HTTP', 'Error de prueba', 500)

    expect(error).toBeInstanceOf(Error)

    expect(error).toMatchObject({
      name: 'ApiError',
      code: 'HTTP',
      message: 'Error de prueba',
      status: 500,
    })
  })

  test('utiliza null cuando no existe estado HTTP', () => {
    expect(new ApiError('NETWORK', 'Sin conexion').status).toBeNull()
  })

  test.each([
    [404, 'No se encontró la información solicitada.'],
    [500, 'El servicio no está disponible temporalmente. Intenta nuevamente.'],
    [503, 'El servicio no está disponible temporalmente. Intenta nuevamente.'],
    [400, 'No fue posible completar la consulta.'],
    [403, 'No fue posible completar la consulta.'],
  ])('traduce el estado HTTP %s', (status, message) => {
    expect(createHttpError(status)).toMatchObject({
      name: 'ApiError',
      code: 'HTTP',
      status,
      message,
    })
  })

  test('identifica respuestas con datos invalidos', () => {
    expect(createDataError()).toMatchObject({
      code: 'DATA',
      status: null,
      message: 'La información recibida tiene un formato inesperado.',
    })
  })

  test('serializa errores de API', () => {
    expect(serializeError(createHttpError(404))).toEqual({
      code: 'HTTP',
      status: 404,
      message: 'No se encontró la información solicitada.',
    })
  })

  test('no expone detalles tecnicos inesperados', () => {
    expect(serializeError(new Error('Detalle interno'))).toEqual({
      code: 'UNKNOWN',
      status: null,
      message: 'Ocurrió un problema inesperado. Intenta nuevamente.',
    })
  })
})
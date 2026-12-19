export class ApiError extends Error {
  constructor(code, message, status = null) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

export function createHttpError(status) {
  if (status === 404) {
    return new ApiError(
      'HTTP',
      'No se encontró la información solicitada.',
      status,
    )
  }

  if (status >= 500) {
    return new ApiError(
      'HTTP',
      'El servicio no está disponible temporalmente. Intenta nuevamente.',
      status,
    )
  }

  return new ApiError(
    'HTTP',
    'No fue posible completar la consulta.',
    status,
  )
}

export function createDataError() {
  return new ApiError(
    'DATA',
    'La información recibida tiene un formato inesperado.',
  )
}

export function serializeError(error) {
  return {
    code: error instanceof ApiError ? error.code : 'UNKNOWN',
    message: error instanceof ApiError
      ? error.message
      : 'Ocurrió un problema inesperado. Intenta nuevamente.',
    status: error instanceof ApiError ? error.status : null,
  }
}
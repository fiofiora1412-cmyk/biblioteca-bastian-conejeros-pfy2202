import {
  ApiError,
  createHttpError,
  createDataError,
} from './apiError.js'

export async function requestJson(url, options = {}) {
  let response

  try {
    response = await fetch(url, options)
  } catch {
    throw new ApiError(
      'NETWORK',
      'No se pudo conectar con el servicio. Revisa tu conexión e intenta nuevamente.',
    )
  }

  if (!response.ok) {
    throw createHttpError(response.status)
  }

  try {
    return await response.json()
  } catch {
    throw createDataError()
  }
}
import { environment } from '../config/viteEnv.js'
import { requestJson } from './httpClient.js'
import {
  isBook,
  isGenre,
  validateItem,
  validateList,
} from './validators.js'

export async function fetchGenres() {
  const data = await requestJson(
    `${environment.apiBaseUrl}/api/genres`,
  )

  return validateList(data, isGenre)
}

export async function fetchBooks(genreId = '') {
  const query = genreId
    ? `?genre=${encodeURIComponent(genreId)}`
    : ''

  const data = await requestJson(
    `${environment.apiBaseUrl}/api/books${query}`,
  )

  return validateList(data, isBook)
}

export async function fetchBookById(id) {
  const data = await requestJson(
    `${environment.apiBaseUrl}/api/books/${encodeURIComponent(id)}`,
  )

  return validateItem(data, isBook)
}
import { useEffect, useState } from 'react'
import { fetchBookById } from '../services/restApi.js'
import { serializeError } from '../services/apiError.js'

export function useBookDetail(id) {
  const [attempt, setAttempt] = useState(0)

  const [result, setResult] = useState({
    id: null,
    attempt: -1,
    status: 'loading',
    book: null,
    error: null,
  })

  useEffect(() => {
    let active = true

    fetchBookById(id)
      .then((book) => {
        if (active) {
          setResult({
            id,
            attempt,
            status: 'succeeded',
            book,
            error: null,
          })
        }
      })
      .catch((error) => {
        if (active) {
          setResult({
            id,
            attempt,
            status: 'failed',
            book: null,
            error: serializeError(error),
          })
        }
      })

    return () => {
      active = false
    }
  }, [id, attempt])

  const current = result.id === id && result.attempt === attempt
    ? result
    : { status: 'loading', book: null, error: null }

  return {
    ...current,
    retry: () => setAttempt((value) => value + 1),
  }
}
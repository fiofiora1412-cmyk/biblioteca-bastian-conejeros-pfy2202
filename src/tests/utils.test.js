import { describe, test, expect } from '@jest/globals'

import { normalizeText } from '../utils/normalizeText.js'
import { formatDate } from '../utils/formatDate.js'

describe('normalizeText', () => {
  test.each([
    ['  FANTASÍA  ', 'fantasia'],
    ['García Márquez', 'garcia marquez'],
    ['ÁÉÍÓÚ', 'aeiou'],
    ['Ñandú', 'nandu'],
    ['El hobbit', 'el hobbit'],
    ['', ''],
  ])('normaliza %s', (input, expected) => {
    expect(normalizeText(input)).toBe(expected)
  })

  test('acepta el argumento omitido', () => {
    expect(normalizeText()).toBe('')
  })
})

describe('formatDate', () => {
  test.each([null, undefined, ''])(
    'representa fechas ausentes',
    (value) => {
      expect(formatDate(value)).toBe('—')
    },
  )

  test('representa una fecha invalida', () => {
    expect(formatDate('invalida')).toBe('Fecha no disponible')
  })

  test('formatea una fecha con configuracion chilena', () => {
    const expected = new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date('2026-12-18T00:00:00Z'))

    expect(formatDate('2026-12-18')).toBe(expected)
  })
})
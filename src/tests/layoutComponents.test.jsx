/**
 * @jest-environment ./src/tests/domEnvironment.cjs
 */

import { describe, test, expect } from '@jest/globals'
import '@testing-library/jest-dom/jest-globals'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BookOpen } from 'lucide-react'

import Header from '../components/layout/Header.jsx'
import Footer from '../components/layout/Footer.jsx'
import StatCard from '../components/dashboard/StatCard.jsx'

import { renderWithProviders } from './renderWithProviders.jsx'

describe('StatCard', () => {
  test('presenta el indicador y su valor numerico', () => {
    render(
      <StatCard
        label="Libros"
        value={36}
        icon={BookOpen}
      />,
    )

    const card = within(screen.getByRole('article'))

    expect(card.getByText('Libros')).toBeInTheDocument()
    expect(card.getByText('36')).toBeInTheDocument()
  })

  test('representa indicadores con valor cero', () => {
    render(
      <StatCard
        label="Disponibles"
        value={0}
        icon={BookOpen}
      />,
    )

    expect(screen.getByText('0')).toBeInTheDocument()
  })
})

describe('Footer', () => {
  test('presenta la identidad institucional del proyecto', () => {
    render(<Footer />)

    const footer = screen.getByRole('contentinfo')

    expect(footer).toHaveTextContent('Lecturas para Todos')
    expect(footer).toHaveTextContent('Bastián Conejeros')
    expect(footer).toHaveTextContent('Duoc UC')
    expect(footer).toHaveTextContent('PFY2202')
    expect(footer).toHaveTextContent('Evaluación Final Transversal')
  })
})

describe('Header', () => {
  test('presenta la identidad de la biblioteca', () => {
    renderWithProviders(<Header />)

    expect(screen.getByRole('banner')).toHaveTextContent(
      'Lecturas para Todos',
    )
  })

  test('presenta los enlaces principales', () => {
    renderWithProviders(<Header />)

    const navigation = within(
      screen.getByRole('navigation', {
        name: 'Navegación principal',
      }),
    )

    expect(
      navigation.getByRole('link', { name: 'Inicio' }),
    ).toHaveAttribute('href', '/')

    expect(
      navigation.getByRole('link', { name: 'Catálogo' }),
    ).toHaveAttribute('href', '/catalogo')

    expect(
      navigation.getByRole('link', {
        name: 'Usuarios y préstamos',
      }),
    ).toHaveAttribute('href', '/usuarios')
  })

  test.each([
    ['/', 'Inicio'],
    ['/catalogo', 'Catálogo'],
    ['/usuarios', 'Usuarios y préstamos'],
  ])(
    'identifica el enlace activo para %s',
    (route, label) => {
      renderWithProviders(<Header />, { route })

      expect(
        screen.getByRole('link', { name: label }),
      ).toHaveAttribute('aria-current', 'page')
    },
  )

  test('permite abrir y cerrar el menu', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Header />)

    const button = screen.getByRole('button', {
      name: 'Abrir menú',
    })

    expect(button).toHaveAttribute('aria-expanded', 'false')

    await user.click(button)

    expect(
      screen.getByRole('button', { name: 'Cerrar menú' }),
    ).toHaveAttribute('aria-expanded', 'true')

    await user.click(button)

    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  test('cierra el menu al seleccionar una ruta', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Header />)

    await user.click(
      screen.getByRole('button', { name: 'Abrir menú' }),
    )

    await user.click(
      screen.getByRole('link', { name: 'Catálogo' }),
    )

    expect(
      screen.getByRole('button', { name: 'Abrir menú' }),
    ).toHaveAttribute('aria-expanded', 'false')

    expect(
      screen.getByRole('link', { name: 'Catálogo' }),
    ).toHaveAttribute('aria-current', 'page')
  })

  test('cierra el menu al seleccionar la marca', async () => {
    const user = userEvent.setup()

    renderWithProviders(<Header />, {
      route: '/usuarios',
    })

    await user.click(
      screen.getByRole('button', { name: 'Abrir menú' }),
    )

    await user.click(
      screen.getByRole('link', {
        name: /Lecturas para Todos/,
      }),
    )

    expect(
      screen.getByRole('button', { name: 'Abrir menú' }),
    ).toHaveAttribute('aria-expanded', 'false')

    expect(
      screen.getByRole('link', { name: 'Inicio' }),
    ).toHaveAttribute('aria-current', 'page')
  })
})
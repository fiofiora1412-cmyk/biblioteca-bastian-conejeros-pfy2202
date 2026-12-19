/**
 * @jest-environment ./src/tests/domEnvironment.cjs
 */

import {
  describe,
  test,
  expect,
  afterEach,
} from '@jest/globals'

import '@testing-library/jest-dom/jest-globals'

import {
  render,
  screen,
  within,
  waitFor,
  cleanup,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'

import App from '../App.jsx'
import { createAppStore } from '../store/store.js'

import {
  getBooks,
  getGenres,
  getUsersWithLoans,
} from '../mocks/data/libraryRepository.js'

function renderApp(route = '/') {
  window.history.replaceState(
    null,
    '',
    `/#${route}`,
  )

  const store = createAppStore()

  return {
    store,
    ...render(
      <Provider store={store}>
        <App />
      </Provider>,
    ),
  }
}

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
})

describe('Integracion de rutas y layout', () => {
  test('presenta el encabezado y pie de pagina', async () => {
    renderApp()

    expect(
      screen.getByRole('banner'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('main'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('contentinfo'),
    ).toHaveTextContent('Lecturas para Todos')

    await waitFor(() => {
      expect(
        screen.queryByRole('status'),
      ).not.toBeInTheDocument()
    })
  })

  test('carga los recursos del dashboard', async () => {
    const { store } = renderApp()

    await waitFor(() => {
      expect(store.getState().books.status).toBe(
        'succeeded',
      )

      expect(store.getState().users.status).toBe(
        'succeeded',
      )
    })

    expect(
      store.getState().books.items,
    ).toHaveLength(36)

    expect(
      store.getState().users.items,
    ).toHaveLength(12)
  })

  test('navega desde inicio hasta el catalogo', async () => {
    const user = userEvent.setup()

    renderApp()

    const navigation = within(
      screen.getByRole('navigation', {
        name: 'Navegación principal',
      }),
    )

    await user.click(
      navigation.getByRole('link', {
        name: 'Catálogo',
      }),
    )

    await screen.findByRole('link', {
      name: `Ver detalle de ${getBooks()[0].title}`,
    })

    expect(window.location.hash).toBe('#/catalogo')
  })

  test('navega desde el catalogo al detalle de un libro', async () => {
    const user = userEvent.setup()
    const book = getBooks()[0]

    renderApp('/catalogo')

    await user.click(
      await screen.findByRole('link', {
        name: `Ver detalle de ${book.title}`,
      }),
    )

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: book.title,
      }),
    ).toBeInTheDocument()

    expect(window.location.hash).toBe(
      `#/catalogo/${book.id}`,
    )
  })

  test('navega hacia usuarios y prestamos', async () => {
    const user = userEvent.setup()
    const reader = getUsersWithLoans()[0]

    renderApp()

    const navigation = within(
      screen.getByRole('navigation', {
        name: 'Navegación principal',
      }),
    )

    await user.click(
      navigation.getByRole('link', {
        name: 'Usuarios y préstamos',
      }),
    )

    expect(
      await screen.findByRole('heading', {
        name: reader.name,
      }),
    ).toBeInTheDocument()

    expect(window.location.hash).toBe('#/usuarios')
  })

  test('navega desde usuarios al historial individual', async () => {
    const user = userEvent.setup()
    const reader = getUsersWithLoans()[0]

    renderApp('/usuarios')

    await user.click(
      await screen.findByRole('link', {
        name: `Ver préstamos de ${reader.name}`,
      }),
    )

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: reader.name,
      }),
    ).toBeInTheDocument()

    expect(window.location.hash).toBe(
      `#/usuarios/${reader.id}`,
    )
  })

  test('aplica el genero indicado en la URL', async () => {
    const genre = getGenres()[0]
    const expected = getBooks(genre.id)

    const { store } = renderApp(
      `/catalogo?genero=${genre.id}`,
    )

    await screen.findByRole('link', {
      name: `Ver detalle de ${expected[0].title}`,
    })

    expect(
      store.getState().books.selectedGenre,
    ).toBe(genre.id)

    expect(
      screen.getAllByRole('link', {
        name: /^Ver detalle de /,
      }),
    ).toHaveLength(expected.length)
  })

  test('permite acceder directamente al detalle bibliografico', async () => {
    const book = getBooks()[0]

    renderApp(`/catalogo/${book.id}`)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: book.title,
      }),
    ).toBeInTheDocument()
  })

  test('permite acceder directamente al historial de un lector', async () => {
    const reader = getUsersWithLoans()[0]

    renderApp(`/usuarios/${reader.id}`)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: reader.name,
      }),
    ).toBeInTheDocument()
  })

  test('presenta una pagina 404 para rutas inexistentes', () => {
    renderApp('/ruta-inexistente')

    expect(
      screen.getByRole('main'),
    ).toHaveTextContent('404')
  })

  test('permite regresar al inicio desde una ruta inexistente', async () => {
    const user = userEvent.setup()

    const { store } = renderApp('/ruta-inexistente')

    const main = within(screen.getByRole('main'))

    await user.click(
      main.getByRole('link', {
        name: /inicio/i,
      }),
    )

    expect(window.location.hash).toBe('#/')

    await waitFor(() => {
      expect(store.getState().books.status).toBe(
        'succeeded',
      )

      expect(store.getState().users.status).toBe(
        'succeeded',
      )
    })
  })
})
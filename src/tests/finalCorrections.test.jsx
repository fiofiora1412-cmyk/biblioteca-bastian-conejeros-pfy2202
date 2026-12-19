/**
 * @jest-environment ./src/tests/domEnvironment.cjs
 */

import '@testing-library/jest-dom/jest-globals'

import {
  describe,
  test,
  expect,
  afterEach,
} from '@jest/globals'

import {
  render,
  screen,
  cleanup,
  waitFor,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'

import App from '../App.jsx'
import { createAppStore } from '../store/store.js'
import { isLoan, isUser } from '../services/validators.js'

import {
  getBooks,
  getUsersWithLoans,
} from '../mocks/data/libraryRepository.js'

const books = getBooks()
const users = getUsersWithLoans()

const activeLoan = users
  .flatMap(user => user.loans)
  .find(loan => loan.status === 'active')

function renderApp(route = '/') {
  window.history.replaceState(null, '', `/#${route}`)

  return render(
    <Provider store={createAppStore()}>
      <App />
    </Provider>,
  )
}

afterEach(() => {
  cleanup()
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
  window.history.replaceState(null, '', '/#/')
})

describe('Integridad de identificadores bibliograficos', () => {
  test.each([undefined, null, '', ' ', 123])(
    'rechaza identificadores de libro invalidos: %s',
    (id) => {
      expect(isLoan({
        ...activeLoan,
        book: {
          ...activeLoan.book,
          id,
        },
      })).toBe(false)
    },
  )

  test('rechaza usuarios con prestamos sin identificador bibliografico', () => {
    expect(isUser({
      ...users[0],
      loans: [{
        ...activeLoan,
        book: {
          ...activeLoan.book,
          id: '',
        },
      }],
    })).toBe(false)
  })

  test('conserva los usuarios validos del repositorio', () => {
    expect(users.every(isUser)).toBe(true)
  })
})

describe('Contadores de resultados', () => {
  test('utiliza singular y plural en el catalogo', async () => {
    const user = userEvent.setup()

    renderApp('/catalogo')

    expect(
      await screen.findByText('36 libros encontrados'),
    ).toBeInTheDocument()

    const search = screen.getByRole('searchbox', {
      name: 'Buscar libro',
    })

    await user.type(search, books[0].isbn)

    expect(
      screen.getByText('1 libro encontrado'),
    ).toBeInTheDocument()

    await user.clear(search)

    expect(
      screen.getByText('36 libros encontrados'),
    ).toBeInTheDocument()
  })

  test('utiliza singular y plural en usuarios', async () => {
    const user = userEvent.setup()

    renderApp('/usuarios')

    expect(
      await screen.findByText('12 usuarios encontrados'),
    ).toBeInTheDocument()

    const search = screen.getByRole('searchbox', {
      name: 'Buscar usuario',
    })

    await user.type(search, users[0].name)

    expect(
      screen.getByText('1 usuario encontrado'),
    ).toBeInTheDocument()

    await user.clear(search)

    expect(
      screen.getByText('12 usuarios encontrados'),
    ).toBeInTheDocument()
  })
})

describe('Desplazamiento durante la navegacion', () => {
  test('reinicia el desplazamiento al cambiar de pagina', async () => {
    const user = userEvent.setup()

    renderApp('/')

    await screen.findByRole('heading', {
      name: 'Cada libro abre un nuevo mundo.',
    })

    document.documentElement.scrollTop = 500
    document.body.scrollTop = 500

    await user.click(
      screen.getByRole('link', {
        name: 'Explorar catálogo',
      }),
    )

    await screen.findByRole('heading', {
      name: 'Catálogo bibliográfico',
    })

    await waitFor(() => {
      expect(document.documentElement.scrollTop).toBe(0)
      expect(document.body.scrollTop).toBe(0)
    })
  })

  test('conserva el desplazamiento al cambiar el filtro de genero', async () => {
    const user = userEvent.setup()

    renderApp('/catalogo')

    await screen.findByText('36 libros encontrados')

    document.documentElement.scrollTop = 300
    document.body.scrollTop = 300

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Género literario',
      }),
      'fantasia',
    )

    await screen.findByText('6 libros encontrados')

    expect(document.documentElement.scrollTop).toBe(300)
    expect(document.body.scrollTop).toBe(300)
  })
})
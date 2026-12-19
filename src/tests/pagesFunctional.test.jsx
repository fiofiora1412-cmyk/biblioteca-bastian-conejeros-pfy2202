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
  cleanup,
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { http, HttpResponse } from 'msw'

import App from '../App.jsx'
import { createAppStore } from '../store/store.js'
import { server } from '../mocks/server.js'
import { normalizeText } from '../utils/normalizeText.js'

import {
  getBooks,
  getGenres,
  getUsersWithLoans,
} from '../mocks/data/libraryRepository.js'

const base = 'http://localhost:5173'
const books = getBooks()
const genres = getGenres()
const readers = getUsersWithLoans()

function renderApp(route = '/') {
  window.history.replaceState(null, '', `/#${route}`)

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

function bookLinks() {
  return screen.queryAllByRole('link', {
    name: /^Ver detalle de /,
  })
}

function readerLinks() {
  return screen.queryAllByRole('link', {
    name: /^Ver préstamos de /,
  })
}

async function openCatalog() {
  renderApp('/catalogo')

  await screen.findByRole('link', {
    name: `Ver detalle de ${books[0].title}`,
  })

  return screen.getByRole('searchbox', {
    name: 'Buscar libro',
  })
}

async function openUsers() {
  renderApp('/usuarios')

  await screen.findByRole('heading', {
    name: readers[0].name,
  })

  return screen.getByRole('searchbox', {
    name: 'Buscar usuario',
  })
}

afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', '/')
})

describe('Catalogo bibliografico', () => {
  test('presenta los 36 libros disponibles en el catalogo', async () => {
    await openCatalog()

    expect(bookLinks()).toHaveLength(36)

    expect(screen.getByRole('status')).toHaveTextContent(
      '36 libros encontrados',
    )
  })

  test.each(['title', 'author', 'isbn'])(
    'permite buscar libros mediante %s',
    async (field) => {
      const user = userEvent.setup()
      const input = await openCatalog()
      const query = books[0][field]

      const expected = books.filter((book) =>
        normalizeText(
          `${book.title} ${book.author} ${book.isbn}`,
        ).includes(normalizeText(query)),
      )

      await user.type(input, query)

      expect(bookLinks()).toHaveLength(expected.length)

      for (const book of expected) {
        expect(
          screen.getByRole('link', {
            name: `Ver detalle de ${book.title}`,
          }),
        ).toBeInTheDocument()
      }
    },
  )

  test('normaliza mayusculas y acentos en las busquedas', async () => {
    const user = userEvent.setup()
    const input = await openCatalog()

    const query = normalizeText(books[0].title).toUpperCase()

    await user.type(input, query)

    expect(
      screen.getByRole('link', {
        name: `Ver detalle de ${books[0].title}`,
      }),
    ).toBeInTheDocument()
  })

  test('filtra por genero y actualiza la URL', async () => {
    const user = userEvent.setup()
    await openCatalog()

    const genre = genres[0]

    const select = screen.getByRole('combobox', {
      name: 'Género literario',
    })

    await user.selectOptions(select, genre.id)

    expect(select).toHaveValue(genre.id)

    expect(bookLinks()).toHaveLength(
      getBooks(genre.id).length,
    )

    expect(window.location.hash).toBe(
      `#/catalogo?genero=${genre.id}`,
    )
  })

  test('permite volver a todos los generos', async () => {
    const user = userEvent.setup()
    await openCatalog()

    const select = screen.getByRole('combobox', {
      name: 'Género literario',
    })

    await user.selectOptions(select, genres[0].id)
    await user.selectOptions(select, '')

    expect(select).toHaveValue('')
    expect(bookLinks()).toHaveLength(36)
    expect(window.location.hash).toBe('#/catalogo')
  })

  test('combina la busqueda con el filtro de genero', async () => {
    const user = userEvent.setup()
    const input = await openCatalog()

    const book = books[0]

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Género literario',
      }),
      book.genreId,
    )

    await user.type(input, book.isbn)

    expect(bookLinks()).toHaveLength(1)

    expect(
      screen.getByRole('link', {
        name: `Ver detalle de ${book.title}`,
      }),
    ).toBeInTheDocument()
  })

  test('restablece simultaneamente la busqueda y el genero', async () => {
    const user = userEvent.setup()
    const input = await openCatalog()

    const select = screen.getByRole('combobox', {
      name: 'Género literario',
    })

    await user.selectOptions(select, genres[0].id)
    await user.type(input, 'sin-coincidencias-999')

    expect(bookLinks()).toHaveLength(0)

    await user.click(
      screen.getByRole('button', {
        name: 'Limpiar filtros',
      }),
    )

    expect(input).toHaveValue('')
    expect(select).toHaveValue('')
    expect(bookLinks()).toHaveLength(36)
    expect(window.location.hash).toBe('#/catalogo')
  })

  test('presenta un estado vacio cuando no existen coincidencias', async () => {
    const user = userEvent.setup()
    const input = await openCatalog()

    await user.type(input, 'libro-inexistente-999')

    expect(bookLinks()).toHaveLength(0)

    expect(
      screen.getByText(
        'Prueba con otro término de búsqueda o género literario.',
      ),
    ).toBeInTheDocument()
  })

  test('recupera el catalogo despues de un error HTTP', async () => {
    const user = userEvent.setup()

    server.use(
      http.get(`${base}/api/books`, () =>
        HttpResponse.json(
          { message: 'Error simulado' },
          { status: 500 },
        ),
      ),
    )

    renderApp('/catalogo')

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      'El servicio no está disponible temporalmente.',
    )

    server.resetHandlers()

    await user.click(
      screen.getByRole('button', {
        name: /reintentar/i,
      }),
    )

    await screen.findByRole('link', {
      name: `Ver detalle de ${books[0].title}`,
    })

    expect(bookLinks()).toHaveLength(36)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('Detalle bibliografico', () => {
  test('presenta un libro sin prestamos activos', async () => {
    const book = books.find(
      (item) => item.borrowers.length === 0,
    )

    renderApp(`/catalogo/${book.id}`)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: book.title,
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByText(book.isbn),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Este libro no tiene préstamos activos.'),
    ).toBeInTheDocument()
  })

  test('presenta los lectores con prestamos activos', async () => {
    const book = books.find(
      (item) => item.borrowers.length > 0,
    )

    renderApp(`/catalogo/${book.id}`)

    await screen.findByRole('heading', {
      level: 1,
      name: book.title,
    })

    for (const borrower of book.borrowers) {
      expect(
        screen.getByRole('link', {
          name: borrower.name,
        }),
      ).toHaveAttribute(
        'href',
        `#/usuarios/${borrower.id}`,
      )
    }
  })

  test('navega desde un libro al historial de su prestatario', async () => {
    const user = userEvent.setup()

    const book = books.find(
      (item) => item.borrowers.length > 0,
    )

    const borrower = book.borrowers[0]

    renderApp(`/catalogo/${book.id}`)

    await user.click(
      await screen.findByRole('link', {
        name: borrower.name,
      }),
    )

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: borrower.name,
      }),
    ).toBeInTheDocument()

    expect(window.location.hash).toBe(
      `#/usuarios/${borrower.id}`,
    )
  })

  test('presenta un error cuando el libro no existe', async () => {
    renderApp('/catalogo/libro-inexistente-999')

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      'No se encontró la información solicitada.',
    )
  })

  test('recupera el detalle despues de un error de conexion', async () => {
    const user = userEvent.setup()
    const book = books[0]

    server.use(
      http.get(`${base}/api/books/:id`, () =>
        HttpResponse.error(),
      ),
    )

    renderApp(`/catalogo/${book.id}`)

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      'No se pudo conectar con el servicio.',
    )

    server.resetHandlers()

    await user.click(
      screen.getByRole('button', {
        name: /reintentar/i,
      }),
    )

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: book.title,
      }),
    ).toBeInTheDocument()
  })
})

describe('Usuarios y prestamos', () => {
  test('presenta los doce lectores registrados', async () => {
    await openUsers()

    expect(readerLinks()).toHaveLength(12)

    expect(screen.getByRole('status')).toHaveTextContent(
      '12 usuarios encontrados',
    )
  })

  test('permite buscar un lector por nombre', async () => {
    const user = userEvent.setup()
    const input = await openUsers()
    const reader = readers[0]

    await user.type(input, reader.name)

    expect(readerLinks()).toHaveLength(1)

    expect(
      screen.getByRole('heading', {
        name: reader.name,
      }),
    ).toBeInTheDocument()
  })

  test('permite buscar un lector por identificador', async () => {
    const user = userEvent.setup()
    const input = await openUsers()
    const reader = readers[0]

    await user.type(input, reader.id.toUpperCase())

    const expected = readers.filter((item) =>
      normalizeText(`${item.name} ${item.id}`).includes(
        normalizeText(reader.id),
      ),
    )

    expect(readerLinks()).toHaveLength(expected.length)

    for (const item of expected) {
      expect(
        screen.getByRole('link', {
          name: `Ver préstamos de ${item.name}`,
        }),
      ).toBeInTheDocument()
    }

    expect(
      screen.getByRole('heading', {
        name: reader.name,
      }),
    ).toBeInTheDocument()
  })

  test('presenta un estado vacio sin coincidencias', async () => {
    const user = userEvent.setup()
    const input = await openUsers()

    await user.type(input, 'usuario-inexistente-999')

    expect(readerLinks()).toHaveLength(0)

    expect(
      screen.getByText(
        'No hay usuarios que coincidan con la búsqueda.',
      ),
    ).toBeInTheDocument()

    await user.clear(input)

    expect(readerLinks()).toHaveLength(12)
  })

  test('recupera el listado despues de un error GraphQL', async () => {
    const user = userEvent.setup()

    server.use(
      http.post(`${base}/graphql`, () =>
        HttpResponse.json({
          errors: [{ message: 'Error simulado' }],
        }),
      ),
    )

    renderApp('/usuarios')

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      'No fue posible consultar los usuarios y préstamos.',
    )

    server.resetHandlers()

    await user.click(
      screen.getByRole('button', {
        name: /reintentar/i,
      }),
    )

    await screen.findByRole('heading', {
      name: readers[0].name,
    })

    expect(readerLinks()).toHaveLength(12)
  })
})

describe('Historial individual de prestamos', () => {
  test('filtra prestamos activos, devueltos y totales', async () => {
    const user = userEvent.setup()

    const allLoans = readers.flatMap((item) => item.loans)

    const activeLoan = allLoans.find(
      (loan) => loan.status === 'active',
    )

    const returnedLoan = allLoans.find(
      (loan) => loan.status === 'returned',
    )

    expect(activeLoan).toBeDefined()
    expect(returnedLoan).toBeDefined()

    const reader = {
      ...readers[0],
      loans: [activeLoan, returnedLoan],
    }

    server.use(
      http.post(`${base}/graphql`, () =>
        HttpResponse.json({
          data: {
            users: readers.map((item) =>
              item.id === reader.id ? reader : item,
            ),
          },
        }),
      ),
    )

    renderApp(`/usuarios/${reader.id}`)

    await screen.findByRole('heading', {
      level: 1,
      name: reader.name,
    })

    const select = screen.getByRole('combobox', {
      name: 'Estado del préstamo',
    })

    const active = reader.loans.filter(
      (loan) => loan.status === 'active',
    )

    const returned = reader.loans.filter(
      (loan) => loan.status === 'returned',
    )

    function expectLoanCount(count) {
      const table = screen.getByRole('table')

      expect(
        within(table).getAllByRole('row'),
      ).toHaveLength(count + 1)
    }

    expectLoanCount(reader.loans.length)

    await user.selectOptions(select, 'active')

    expect(select).toHaveValue('active')
    expectLoanCount(active.length)

    await user.selectOptions(select, 'returned')

    expect(select).toHaveValue('returned')
    expectLoanCount(returned.length)

    await user.selectOptions(select, 'all')

    expectLoanCount(reader.loans.length)
  })

  test('presenta un usuario inexistente sin romper la interfaz', async () => {
    renderApp('/usuarios/usuario-inexistente-999')

    expect(
      await screen.findByText('Usuario no encontrado'),
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'El identificador solicitado no corresponde a un lector registrado.',
      ),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('link', {
        name: 'Volver a usuarios',
      }),
    ).toHaveAttribute('href', '#/usuarios')
  })

  test('recupera el historial despues de un error GraphQL', async () => {
    const user = userEvent.setup()
    const reader = readers[0]

    server.use(
      http.post(`${base}/graphql`, () =>
        HttpResponse.json({
          errors: [{ message: 'Error simulado' }],
        }),
      ),
    )

    renderApp(`/usuarios/${reader.id}`)

    expect(
      await screen.findByRole('alert'),
    ).toBeInTheDocument()

    server.resetHandlers()

    await user.click(
      screen.getByRole('button', {
        name: /reintentar/i,
      }),
    )

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: reader.name,
      }),
    ).toBeInTheDocument()
  })
})

describe('Indicadores del dashboard', () => {
  test('presenta los seis indicadores con sus valores correctos', async () => {
    renderApp()

    const catalog = within(
      screen.getByRole('region', {
        name: 'Resumen del catálogo',
      }),
    )

    const users = within(
      screen.getByRole('region', {
        name: 'Resumen de usuarios',
      }),
    )

    await catalog.findByText('Libros')
    await users.findByText('Usuarios registrados')

    const catalogIndicators = [
      ['Libros', '36'],
      ['Ejemplares', '143'],
      ['Disponibles', '125'],
      ['Prestados', '18'],
    ]

    for (const [label, value] of catalogIndicators) {
      expect(
        catalog.getByText(label).parentElement,
      ).toHaveTextContent(value)
    }

    const userIndicators = [
      ['Usuarios registrados', '12'],
      ['Préstamos registrados', '24'],
    ]

    for (const [label, value] of userIndicators) {
      expect(
        users.getByText(label).parentElement,
      ).toHaveTextContent(value)
    }
  })

  test('presenta enlaces para los seis generos literarios', async () => {
    renderApp()

    await screen.findByRole('link', {
      name: genres[0].name,
      exact: true,
    })

    for (const genre of genres) {
      expect(
        screen.getByRole('link', {
          name: genre.name,
          exact: true,
        }),
      ).toHaveAttribute(
        'href',
        `#/catalogo?genero=${genre.id}`,
      )
    }
  })

  test('permite explorar el catalogo desde un genero', async () => {
    const user = userEvent.setup()
    const genre = genres[0]

    renderApp()

    await user.click(
      await screen.findByRole('link', {
        name: genre.name,
        exact: true,
      }),
    )

    expect(
      await screen.findByRole('combobox', {
        name: 'Género literario',
      }),
    ).toHaveValue(genre.id)

    expect(bookLinks()).toHaveLength(
      getBooks(genre.id).length,
    )
  })
})
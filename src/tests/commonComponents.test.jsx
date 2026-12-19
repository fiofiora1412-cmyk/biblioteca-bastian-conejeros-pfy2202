/**
 * @jest-environment ./src/tests/domEnvironment.cjs
 */

import { describe, test, expect, jest } from '@jest/globals'
import '@testing-library/jest-dom/jest-globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import AsyncState from '../components/common/AsyncState.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import ErrorState from '../components/common/ErrorState.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import PageHeading from '../components/common/PageHeading.jsx'
import StartupError from '../components/common/StartupError.jsx'

describe('LoadingState', () => {
  test('presenta un estado de carga accesible', () => {
    render(<LoadingState />)

    expect(screen.getByRole('status')).toHaveTextContent(
      'Cargando información...',
    )
  })

  test('acepta un mensaje personalizado', () => {
    render(<LoadingState message="Consultando libros" />)

    expect(screen.getByRole('status')).toHaveTextContent(
      'Consultando libros',
    )
  })
})

describe('EmptyState', () => {
  test('presenta los mensajes predeterminados', () => {
    render(<EmptyState />)

    expect(
      screen.getByRole('heading', {
        name: 'No se encontraron resultados',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'No hay información disponible para esta consulta.',
      ),
    ).toBeInTheDocument()
  })

  test('acepta titulo y mensaje personalizados', () => {
    render(
      <EmptyState
        title="Sin libros"
        message="Intenta otra búsqueda"
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Sin libros' }),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Intenta otra búsqueda'),
    ).toBeInTheDocument()
  })
})

describe('ErrorState', () => {
  test('presenta el mensaje de error recibido', () => {
    render(
      <ErrorState
        error={{ message: 'Servicio no disponible' }}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Servicio no disponible',
    )
  })

  test('presenta un mensaje alternativo sin error', () => {
    render(<ErrorState />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Ocurrió un problema inesperado.',
    )
  })

  test('utiliza el mensaje alternativo si esta vacio', () => {
    render(<ErrorState error={{ message: '' }} />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Ocurrió un problema inesperado.',
    )
  })

  test('no presenta reintento sin callback', () => {
    render(<ErrorState />)

    expect(
      screen.queryByRole('button'),
    ).not.toBeInTheDocument()
  })

  test('ejecuta el callback al reintentar', async () => {
    const retry = jest.fn()
    const user = userEvent.setup()

    render(<ErrorState onRetry={retry} />)

    await user.click(
      screen.getByRole('button', { name: 'Reintentar' }),
    )

    expect(retry).toHaveBeenCalledTimes(1)
  })
})

describe('AsyncState', () => {
  test.each(['idle', 'loading'])(
    'presenta carga para el estado %s',
    (status) => {
      render(
        <AsyncState status={status}>
          <p>Contenido protegido</p>
        </AsyncState>,
      )

      expect(screen.getByRole('status')).toBeInTheDocument()

      expect(
        screen.queryByText('Contenido protegido'),
      ).not.toBeInTheDocument()
    },
  )

  test('presenta errores antes que resultados vacios', async () => {
    const retry = jest.fn()
    const user = userEvent.setup()

    render(
      <AsyncState
        status="failed"
        error={{ message: 'Error de conexión' }}
        onRetry={retry}
        isEmpty
      >
        <p>Contenido protegido</p>
      </AsyncState>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Error de conexión',
    )

    expect(
      screen.queryByText('Contenido protegido'),
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Reintentar' }),
    )

    expect(retry).toHaveBeenCalledTimes(1)
  })

  test('presenta un estado vacio personalizado', () => {
    render(
      <AsyncState
        status="succeeded"
        isEmpty
        emptyMessage="Sin coincidencias"
      >
        <p>Contenido protegido</p>
      </AsyncState>,
    )

    expect(
      screen.getByText('Sin coincidencias'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Contenido protegido'),
    ).not.toBeInTheDocument()
  })

  test('presenta el contenido al completar la carga', () => {
    render(
      <AsyncState status="succeeded">
        <p>Contenido disponible</p>
      </AsyncState>,
    )

    expect(
      screen.getByText('Contenido disponible'),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('alert'),
    ).not.toBeInTheDocument()
  })
})

describe('PageHeading', () => {
  test('presenta titulo y textos complementarios', () => {
    render(
      <PageHeading
        eyebrow="Colección"
        title="Catálogo"
        description="Consulta nuestros libros"
      />,
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Catálogo',
      }),
    ).toBeInTheDocument()

    expect(screen.getByText('Colección')).toBeInTheDocument()

    expect(
      screen.getByText('Consulta nuestros libros'),
    ).toBeInTheDocument()
  })

  test('permite omitir los textos opcionales', () => {
    const { container } = render(
      <PageHeading title="Catálogo" />,
    )

    expect(
      screen.getByRole('heading', { level: 1 }),
    ).toHaveTextContent('Catálogo')

    expect(container.querySelectorAll('p')).toHaveLength(0)
  })
})

describe('StartupError', () => {
  test('informa un fallo de inicializacion', () => {
    render(<StartupError onRetry={jest.fn()} />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No pudimos iniciar la biblioteca',
    )

    expect(
      screen.getByRole('main'),
    ).toBeInTheDocument()
  })

  test('permite reintentar la inicializacion', async () => {
    const retry = jest.fn()
    const user = userEvent.setup()

    render(<StartupError onRetry={retry} />)

    await user.click(
      screen.getByRole('button', { name: 'Reintentar' }),
    )

    expect(retry).toHaveBeenCalledTimes(1)
  })
})
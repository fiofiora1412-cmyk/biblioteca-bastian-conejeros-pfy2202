import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { createAppStore } from '../store/store.js'

export function renderWithProviders(
  ui,
  {
    route = '/',
    store = createAppStore(),
    ...options
  } = {},
) {
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>
          {ui}
        </MemoryRouter>
      </Provider>,
      options,
    ),
  }
}
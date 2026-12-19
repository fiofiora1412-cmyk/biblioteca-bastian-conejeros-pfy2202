import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { fetchBooks, fetchGenres } from '../../services/restApi.js'
import { serializeError } from '../../services/apiError.js'

export const loadCatalog = createAsyncThunk(
  'books/loadCatalog',
  async (_, { rejectWithValue }) => {
    try {
      const [books, genres] = await Promise.all([
        fetchBooks(),
        fetchGenres(),
      ])

      return { books, genres }
    } catch (error) {
      return rejectWithValue(serializeError(error))
    }
  },
  {
    condition: (_, { getState }) =>
      getState().books.status !== 'loading',
  },
)

const booksSlice = createSlice({
  name: 'books',

  initialState: {
    items: [],
    genres: [],
    selectedGenre: '',
    status: 'idle',
    error: null,
  },

  reducers: {
    setSelectedGenre(state, action) {
      state.selectedGenre = action.payload
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(loadCatalog.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadCatalog.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload.books
        state.genres = action.payload.genres
      })
      .addCase(loadCatalog.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? {
          code: 'UNKNOWN',
          message: 'No fue posible cargar el catálogo.',
          status: null,
        }
      })
  },
})

export const { setSelectedGenre } = booksSlice.actions
export default booksSlice.reducer
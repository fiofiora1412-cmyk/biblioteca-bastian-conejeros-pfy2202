import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { fetchUsersWithLoans } from '../../services/graphqlApi.js'
import { serializeError } from '../../services/apiError.js'

export const loadUsers = createAsyncThunk(
  'users/loadUsers',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchUsersWithLoans()
    } catch (error) {
      return rejectWithValue(serializeError(error))
    }
  },
  {
    condition: (_, { getState }) =>
      getState().users.status !== 'loading',
  },
)

const usersSlice = createSlice({
  name: 'users',

  initialState: {
    items: [],
    status: 'idle',
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(loadUsers.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loadUsers.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(loadUsers.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? {
          code: 'UNKNOWN',
          message: 'No fue posible cargar los usuarios.',
          status: null,
        }
      })
  },
})

export default usersSlice.reducer
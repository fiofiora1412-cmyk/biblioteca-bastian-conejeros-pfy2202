import { environment } from '../config/viteEnv.js'
import { GET_USERS_WITH_LOANS } from '../graphql/queries.js'
import { requestJson } from './httpClient.js'
import { ApiError } from './apiError.js'
import { isUser, validateList } from './validators.js'

export async function fetchUsersWithLoans() {
  const result = await requestJson(
    `${environment.apiBaseUrl}/graphql`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operationName: 'GetUsersWithLoans',
        query: GET_USERS_WITH_LOANS,
      }),
    },
  )

  if (Array.isArray(result?.errors) && result.errors.length > 0) {
    throw new ApiError(
      'GRAPHQL',
      'No fue posible consultar los usuarios y préstamos.',
    )
  }

  return validateList(result?.data?.users, isUser)
}
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

export function useResource(resource, loadAction) {
  const dispatch = useDispatch()
  const state = useSelector((rootState) => rootState[resource])

  useEffect(() => {
    if (state.status === 'idle') {
      dispatch(loadAction())
    }
  }, [dispatch, loadAction, state.status])

  return {
    ...state,
    retry: () => dispatch(loadAction()),
  }
}
import LoadingState from './LoadingState.jsx'
import ErrorState from './ErrorState.jsx'
import EmptyState from './EmptyState.jsx'

export default function AsyncState({
  status,
  error,
  onRetry,
  isEmpty = false,
  emptyMessage,
  children,
}) {
  if (status === 'idle' || status === 'loading') {
    return <LoadingState />
  }

  if (status === 'failed') {
    return <ErrorState error={error} onRetry={onRetry} />
  }

  if (isEmpty) {
    return <EmptyState message={emptyMessage} />
  }

  return children
}
import { LoaderCircle } from 'lucide-react'

export default function LoadingState({ message = 'Cargando información...' }) {
  return (
    <div
      role="status"
      className="flex min-h-56 flex-col items-center justify-center gap-4 rounded-2xl border border-library-200 bg-white p-8"
    >
      <LoaderCircle
        size={32}
        className="animate-spin text-library-600"
        aria-hidden="true"
      />
      <p className="text-library-700">{message}</p>
    </div>
  )
}
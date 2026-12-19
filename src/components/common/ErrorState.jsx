import { AlertCircle, RefreshCw } from 'lucide-react'

export default function ErrorState({ error, onRetry }) {
  return (
    <section
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
    >
      <AlertCircle
        size={36}
        className="mx-auto mb-4 text-red-700"
        aria-hidden="true"
      />

      <h2 className="text-xl font-bold text-red-900">
        No pudimos cargar la información
      </h2>

      <p className="mt-3 text-red-800">
        {error?.message || 'Ocurrió un problema inesperado.'}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-library-800 px-5 py-3 font-semibold text-white hover:bg-library-700"
        >
          <RefreshCw size={18} aria-hidden="true" />
          Reintentar
        </button>
      )}
    </section>
  )
}
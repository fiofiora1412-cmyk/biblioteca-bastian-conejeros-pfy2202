export default function StartupError({ onRetry }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-paper p-6">
      <section
        role="alert"
        className="max-w-lg rounded-2xl border border-red-200 bg-white p-8 shadow-lg"
      >
        <p className="text-sm font-semibold uppercase tracking-widest text-red-700">
          Servicio no disponible
        </p>

        <h1 className="mt-3 font-serif text-3xl font-bold">
          No pudimos iniciar la biblioteca
        </h1>

        <p className="mt-4 text-library-600">
          El servicio de datos no se inició correctamente.
          Intenta nuevamente para continuar.
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-6 rounded-xl bg-library-800 px-5 py-3 font-semibold text-white"
        >
          Reintentar
        </button>
      </section>
    </main>
  )
}
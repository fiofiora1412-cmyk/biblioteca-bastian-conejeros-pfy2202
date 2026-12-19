import { SearchX } from 'lucide-react'

export default function EmptyState({
  title = 'No se encontraron resultados',
  message = 'No hay información disponible para esta consulta.',
}) {
  return (
    <section className="rounded-2xl border border-dashed border-library-300 bg-white p-10 text-center">
      <SearchX
        size={40}
        className="mx-auto mb-4 text-library-500"
        aria-hidden="true"
      />

      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-3 text-library-700">{message}</p>
    </section>
  )
}
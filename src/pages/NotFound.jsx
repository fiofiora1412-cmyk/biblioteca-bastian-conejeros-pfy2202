import { Link } from 'react-router-dom'
import { BookOpen, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl rounded-3xl border border-library-200 bg-white p-10 text-center">
      <BookOpen
        size={48}
        className="mx-auto text-library-500"
        aria-hidden="true"
      />

      <p className="mt-6 font-serif text-7xl font-bold text-library-900">
        404
      </p>

      <h1 className="mt-4 font-serif text-3xl font-bold">
        Página no encontrada
      </h1>

      <p className="mt-4 text-library-700">
        La página que buscas no existe o ya no está disponible.
      </p>

      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-library-800 px-5 py-3 font-semibold text-white"
      >
        <ArrowLeft size={18} aria-hidden="true" />
        Volver al inicio
      </Link>
    </section>
  )
}
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import BookCover from './BookCover.jsx'
import AvailabilityBadge from './AvailabilityBadge.jsx'

export default function BookCard({ book }) {
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-library-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <BookCover book={book} compact />

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-library-600">
            {book.genre}
          </p>

          <h2 className="break-words font-serif text-xl font-bold leading-tight text-library-950">
            {book.title}
          </h2>

          <p className="mt-1 text-sm text-library-700">
            {book.author}
          </p>

          <p className="mt-2 break-all text-xs text-library-600">
            <span className="font-semibold">ISBN: </span>
            <span>{book.isbn}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AvailabilityBadge
            availableCopies={book.availableCopies}
          />

          <span className="text-xs text-library-600">
            {book.availableCopies} de {book.totalCopies} ejemplares
          </span>
        </div>

        <dl
          aria-label="Disponibilidad de ejemplares"
          className="grid grid-cols-3 gap-1 rounded-xl bg-library-50 p-2 text-center"
        >
          <div>
            <dt className="text-xs font-medium text-library-700">
              Totales
            </dt>
            <dd className="mt-1 text-xl font-bold text-library-950">
              {book.totalCopies}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-library-700">
              Disponibles
            </dt>
            <dd className="mt-1 text-xl font-bold text-emerald-700">
              {book.availableCopies}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-library-700">
              Prestados
            </dt>
            <dd className="mt-1 text-xl font-bold text-amber-800">
              {book.loanedCopies}
            </dd>
          </div>
        </dl>

        <section
          aria-label="Usuarios con préstamos activos"
          className="rounded-xl border border-library-100 bg-paper p-3"
        >
          <h3 className="text-xs font-semibold text-library-800">
            Usuarios con préstamos activos
          </h3>

          {book.borrowers.length > 0 ? (
            <ul className="mt-2 space-y-1">
              {book.borrowers.map((borrower) => (
                <li key={borrower.id}>
                  <Link
                    to={`/usuarios/${borrower.id}`}
                    className="break-words text-sm font-medium text-library-700 underline decoration-library-300 underline-offset-4 hover:text-library-950"
                  >
                    {borrower.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-library-600">
              Sin préstamos activos
            </p>
          )}
        </section>

        <Link
          to={`/catalogo/${book.id}`}
          aria-label={`Ver detalle de ${book.title}`}
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-library-800 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-library-950"
        >
          Ver detalle
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
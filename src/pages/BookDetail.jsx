import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Users } from 'lucide-react'
import { useBookDetail } from '../hooks/useBookDetail.js'
import AsyncState from '../components/common/AsyncState.jsx'
import BookCover from '../components/books/BookCover.jsx'
import AvailabilityBadge from '../components/books/AvailabilityBadge.jsx'

export default function BookDetail() {
  const { id } = useParams()
  const { book, status, error, retry } = useBookDetail(id)

  return (
    <div>
      <Link
        to="/catalogo"
        className="mb-6 inline-flex items-center gap-2 font-semibold text-library-700"
      >
        <ArrowLeft size={18} aria-hidden="true" />
        Volver al catálogo
      </Link>

      <AsyncState status={status} error={error} onRetry={retry}>
        {book && (
          <div className="space-y-8">
            <section className="grid gap-8 rounded-3xl border border-library-200 bg-white p-6 sm:p-8 md:grid-cols-[260px_1fr]">
              <div className="mx-auto w-full max-w-72">
                <BookCover book={book} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-library-600">
                  {book.genre}
                </p>

                <h1 className="mt-4 font-serif text-4xl font-bold sm:text-5xl">
                  {book.title}
                </h1>

                <p className="mt-4 text-xl text-library-700">
                  {book.author}
                </p>

                <dl className="mt-6 space-y-3">
                  <div>
                    <dt className="text-sm font-semibold text-library-600">ISBN</dt>
                    <dd className="mt-1 font-mono">{book.isbn}</dd>
                  </div>

                  <div>
                    <dt className="text-sm font-semibold text-library-600">Disponibilidad</dt>
                    <dd className="mt-2">
                      <AvailabilityBadge availableCopies={book.availableCopies} />
                    </dd>
                  </div>
                </dl>

                <div className="mt-8 grid grid-cols-3 gap-3">
                  {[
                    ['Totales', book.totalCopies],
                    ['Disponibles', book.availableCopies],
                    ['Prestados', book.loanedCopies],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-library-50 p-4 text-center">
                      <p className="text-3xl font-bold">{value}</p>
                      <p className="mt-1 text-xs text-library-700">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-library-200 bg-white p-6">
              <h2 className="flex items-center gap-3 font-serif text-2xl font-bold">
                <Users size={24} aria-hidden="true" />
                Usuarios con préstamos activos
              </h2>

              {book.borrowers.length === 0 ? (
                <p className="mt-5 text-library-700">
                  Este libro no tiene préstamos activos.
                </p>
              ) : (
                <ul className="mt-5 divide-y divide-library-100">
                  {book.borrowers.map((borrower) => (
                    <li key={borrower.id} className="py-4">
                      <Link
                        to={`/usuarios/${borrower.id}`}
                        className="font-semibold text-library-700 underline"
                      >
                        {borrower.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </AsyncState>
    </div>
  )
}
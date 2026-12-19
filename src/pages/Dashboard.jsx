import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  BookOpen, Library, Users, BookCheck,
  BookMarked, ClipboardList, ArrowRight,
} from 'lucide-react'
import { useResource } from '../hooks/useResource.js'
import { loadCatalog } from '../store/slices/booksSlice.js'
import { loadUsers } from '../store/slices/usersSlice.js'
import { selectStatistics } from '../store/selectors.js'
import AsyncState from '../components/common/AsyncState.jsx'
import StatCard from '../components/dashboard/StatCard.jsx'

export default function Dashboard() {
  const catalog = useResource('books', loadCatalog)
  const readers = useResource('users', loadUsers)
  const stats = useSelector(selectStatistics)

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl bg-library-900 px-7 py-12 text-white sm:px-12 sm:py-16">
        <BookOpen
          size={230}
          className="pointer-events-none absolute -right-10 -top-5 opacity-5"
          aria-hidden="true"
        />

        <div className="relative max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-gold">
            Bienvenido a tu biblioteca
          </p>

          <h1 className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-6xl">
            Cada libro abre un nuevo mundo.
          </h1>

          <p className="mt-5 max-w-xl leading-relaxed text-library-200">
            Explora nuestro catálogo bibliográfico y consulta la
            disponibilidad de ejemplares, lectores y préstamos.
          </p>

          <Link
            to="/catalogo"
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-gold px-6 py-4 font-bold text-library-950 transition hover:bg-white"
          >
            Explorar catálogo
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section aria-label="Resumen del catálogo">
        <h2 className="mb-5 font-serif text-3xl font-bold">
          Colección bibliográfica
        </h2>

        <AsyncState
          status={catalog.status}
          error={catalog.error}
          onRetry={catalog.retry}
        >
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Libros" value={stats.totalBooks} icon={Library} />
            <StatCard label="Ejemplares" value={stats.totalCopies} icon={BookOpen} />
            <StatCard label="Disponibles" value={stats.availableCopies} icon={BookCheck} />
            <StatCard label="Prestados" value={stats.loanedCopies} icon={BookMarked} />
          </div>
        </AsyncState>
      </section>

      <section aria-label="Resumen de usuarios">
        <h2 className="mb-5 font-serif text-3xl font-bold">
          Comunidad lectora
        </h2>

        <AsyncState
          status={readers.status}
          error={readers.error}
          onRetry={readers.retry}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Usuarios registrados" value={stats.totalUsers} icon={Users} />
            <StatCard label="Préstamos registrados" value={stats.totalLoans} icon={ClipboardList} />
          </div>
        </AsyncState>
      </section>

      <section className="rounded-2xl border border-library-200 bg-white p-6 sm:p-8">
        <h2 className="font-serif text-2xl font-bold">
          Explora por género
        </h2>

        <AsyncState
          status={catalog.status}
          error={catalog.error}
          onRetry={catalog.retry}
          isEmpty={catalog.genres.length === 0}
        >
          <div className="mt-6 flex flex-wrap gap-3">
            {catalog.genres.map((genre) => (
              <Link
                key={genre.id}
                to={`/catalogo?genero=${genre.id}`}
                className="rounded-full border border-library-200 bg-library-50 px-5 py-3 text-sm font-semibold text-library-700 transition hover:bg-library-800 hover:text-white"
              >
                {genre.name}
              </Link>
            ))}
          </div>
        </AsyncState>
      </section>
    </div>
  )
}
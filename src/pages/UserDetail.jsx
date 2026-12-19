import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, UserRound } from 'lucide-react'
import { useResource } from '../hooks/useResource.js'
import { loadUsers } from '../store/slices/usersSlice.js'
import AsyncState from '../components/common/AsyncState.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import LoanTable from '../components/users/LoanTable.jsx'

export default function UserDetail() {
  const { id } = useParams()
  const readers = useResource('users', loadUsers)
  const [filter, setFilter] = useState('all')

  const user = readers.items.find((item) => item.id === id)

  const loans = user?.loans || []
  const activeLoans = loans.filter((loan) => loan.status === 'active')

  const visibleLoans = filter === 'all'
    ? loans
    : loans.filter((loan) => loan.status === filter)

  return (
    <div>
      <Link
        to="/usuarios"
        className="mb-6 inline-flex items-center gap-2 font-semibold text-library-700"
      >
        <ArrowLeft size={18} aria-hidden="true" />
        Volver a usuarios
      </Link>

      <AsyncState
        status={readers.status}
        error={readers.error}
        onRetry={readers.retry}
      >
        {!user ? (
          <EmptyState
            title="Usuario no encontrado"
            message="El identificador solicitado no corresponde a un lector registrado."
          />
        ) : (
          <div className="space-y-8">
            <section className="rounded-3xl bg-library-900 p-8 text-white">
              <div className="flex flex-wrap items-center gap-5">
                <span className="rounded-2xl bg-white/10 p-5">
                  <UserRound size={36} aria-hidden="true" />
                </span>

                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-gold">
                    Perfil del lector
                  </p>

                  <h1 className="mt-2 font-serif text-4xl font-bold">
                    {user.name}
                  </h1>

                  <p className="mt-2 text-library-200">
                    {user.id.toUpperCase()}
                  </p>
                </div>
              </div>

              <dl className="mt-8 grid grid-cols-3 gap-3">
                {[
                  ['Totales', loans.length],
                  ['Activos', activeLoans.length],
                  ['Devueltos', loans.length - activeLoans.length],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-white/10 p-4">
                    <dt className="text-xs text-library-200">{label}</dt>
                    <dd className="mt-2 text-3xl font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-serif text-3xl font-bold">
                  Historial de préstamos
                </h2>

                <div>
                  <label htmlFor="loan-filter" className="mb-2 block text-sm font-semibold">
                    Estado del préstamo
                  </label>

                  <select
                    id="loan-filter"
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    className="rounded-xl border border-library-300 bg-white p-3"
                  >
                    <option value="all">Todos los préstamos</option>
                    <option value="active">Activos</option>
                    <option value="returned">Devueltos</option>
                  </select>
                </div>
              </div>

              <LoanTable loans={visibleLoans} />
            </section>
          </div>
        )}
      </AsyncState>
    </div>
  )
}
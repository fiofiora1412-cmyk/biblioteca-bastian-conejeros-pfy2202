import { Link } from 'react-router-dom'
import { ArrowRight, UserRound } from 'lucide-react'

export default function UserCard({ user }) {
  const activeLoans = user.loans.filter(
    (loan) => loan.status === 'active',
  ).length

  return (
    <article className="rounded-2xl border border-library-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <span className="rounded-full bg-library-100 p-4 text-library-700">
          <UserRound size={24} aria-hidden="true" />
        </span>

        <div>
          <h2 className="text-lg font-bold">{user.name}</h2>
          <p className="text-sm text-library-600">
            {user.id.toUpperCase()}
          </p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-library-50 p-3">
          <dt className="text-xs text-library-700">Préstamos totales</dt>
          <dd className="mt-1 text-2xl font-bold">{user.loans.length}</dd>
        </div>

        <div className="rounded-xl bg-library-50 p-3">
          <dt className="text-xs text-library-700">Préstamos activos</dt>
          <dd className="mt-1 text-2xl font-bold">{activeLoans}</dd>
        </div>
      </dl>

      <Link
        to={`/usuarios/${user.id}`}
        aria-label={`Ver préstamos de ${user.name}`}
        className="mt-6 flex items-center justify-between rounded-xl bg-library-800 px-4 py-3 text-sm font-semibold text-white hover:bg-library-700"
      >
        Ver préstamos
        <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </article>
  )
}
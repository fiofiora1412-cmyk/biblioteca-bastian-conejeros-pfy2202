export default function LoanStatus({ status }) {
  const active = status === 'active'

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? 'bg-amber-100 text-amber-900'
          : 'bg-emerald-100 text-emerald-900'
      }`}
    >
      {active ? 'Préstamo activo' : 'Devuelto'}
    </span>
  )
}
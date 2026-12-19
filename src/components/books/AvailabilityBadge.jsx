export default function AvailabilityBadge({ availableCopies }) {
  const available = availableCopies > 0

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        available
          ? 'bg-emerald-100 text-emerald-900'
          : 'bg-amber-100 text-amber-900'
      }`}
    >
      {available ? 'Disponible' : 'Sin disponibilidad'}
    </span>
  )
}
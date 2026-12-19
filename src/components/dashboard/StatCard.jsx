export default function StatCard({ label, value, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-library-200 bg-white p-5 shadow-sm">
      <div className="mb-5 inline-flex rounded-xl bg-library-100 p-3 text-library-700">
        <Icon size={23} aria-hidden="true" />
      </div>

      <p className="text-sm font-medium text-library-700">{label}</p>

      <p className="mt-2 text-4xl font-bold tracking-tight text-library-900">
        {value}
      </p>
    </article>
  )
}
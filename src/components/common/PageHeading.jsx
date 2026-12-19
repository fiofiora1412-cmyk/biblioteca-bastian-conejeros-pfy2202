export default function PageHeading({ eyebrow, title, description }) {
  return (
    <header className="mb-8">
      {eyebrow && (
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-library-600">
          {eyebrow}
        </p>
      )}

      <h1 className="font-serif text-4xl font-bold tracking-tight text-library-900 sm:text-5xl">
        {title}
      </h1>

      {description && (
        <p className="mt-4 max-w-3xl leading-relaxed text-library-700">
          {description}
        </p>
      )}
    </header>
  )
}
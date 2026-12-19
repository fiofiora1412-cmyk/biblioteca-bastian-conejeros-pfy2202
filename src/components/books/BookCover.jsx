import { BookOpen } from 'lucide-react'

const palettes = {
  ficcion: 'from-emerald-950 to-emerald-700',
  fantasia: 'from-violet-950 to-violet-700',
  'ciencia-ficcion': 'from-slate-950 to-blue-800',
  misterio: 'from-zinc-950 to-zinc-700',
  historia: 'from-amber-950 to-amber-700',
  'desarrollo-personal': 'from-teal-950 to-teal-700',
}

export default function BookCover({ book, compact = false }) {
  const palette = palettes[book.genreId] || 'from-library-900 to-library-600'

  return (
    <div
      aria-hidden="true"
      className={`relative flex flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br ${palette} text-white shadow-md ${compact ? 'h-40 p-4' : 'aspect-[4/5] p-6'}`}
    >
      <div className={`pointer-events-none absolute rounded-lg border border-white/20 ${compact ? 'inset-2' : 'inset-3'}`} />

      <div className="relative flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">
          Colección literaria
        </span>

        <BookOpen size={20} />
      </div>

      <div className={`relative min-w-0 ${compact ? 'py-1' : 'py-4'}`}>
        <p className={`h-px w-10 bg-gold ${compact ? 'mb-2' : 'mb-4'}`} />

        <p className={`font-serif font-bold leading-tight ${compact ? 'line-clamp-2 text-lg' : 'text-2xl'}`}>
          {book.title}
        </p>

        <p className={`text-white/80 ${compact ? 'mt-1 truncate text-xs' : 'mt-4 text-sm'}`}>
          {book.author}
        </p>
      </div>

      <p className="relative text-[10px] uppercase tracking-widest text-white/70">
        Lecturas para Todos
      </p>
    </div>
  )
}
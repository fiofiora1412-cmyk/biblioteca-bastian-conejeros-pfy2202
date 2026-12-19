import { BookOpen } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-library-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 text-sm text-library-700 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div>
          <p className="flex items-center gap-2 font-serif text-lg font-bold">
            <BookOpen size={20} aria-hidden="true" />
            Lecturas para Todos
          </p>
          <p className="mt-2">El conocimiento al alcance de todos.</p>
        </div>

        <div className="sm:text-right">
          <p className="font-semibold">Bastián Conejeros · Duoc UC</p>
          <p>PFY2202 · Desarrollo Frontend II</p>
          <p>Evaluación Final Transversal · 2026</p>
        </div>
      </div>
    </footer>
  )
}
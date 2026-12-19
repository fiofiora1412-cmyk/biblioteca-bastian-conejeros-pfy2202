import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { BookOpen, LayoutDashboard, Library, Users, Menu, X } from 'lucide-react'

const links = [
  { to: '/', label: 'Inicio', icon: LayoutDashboard },
  { to: '/catalogo', label: 'Catálogo', icon: Library },
  { to: '/usuarios', label: 'Usuarios y préstamos', icon: Users },
]

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-library-900 text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-5 lg:gap-4 lg:px-8 lg:py-4">

        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 lg:flex-none"
        >
          <span className="shrink-0 rounded-xl bg-white/10 p-2 sm:p-3">
            <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </span>

          <span>
            <span className="block font-serif text-base font-bold leading-tight sm:text-xl">
              Lecturas para Todos
            </span>
            <span className="block text-[10px] tracking-wider text-gold sm:text-xs sm:tracking-widest">
              BIBLIOTECA DIGITAL
            </span>
          </span>
        </Link>

        <button
          type="button"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg lg:hidden"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav
          id="main-navigation"
          aria-label="Navegación principal"
          className={`${menuOpen ? 'flex' : 'hidden'} w-full flex-col gap-2 lg:flex lg:w-auto lg:flex-row`}
        >
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'text-library-200 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
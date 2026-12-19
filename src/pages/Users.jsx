import { useState } from 'react'
import { Search } from 'lucide-react'
import { useResource } from '../hooks/useResource.js'
import { loadUsers } from '../store/slices/usersSlice.js'
import { normalizeText } from '../utils/normalizeText.js'
import PageHeading from '../components/common/PageHeading.jsx'
import AsyncState from '../components/common/AsyncState.jsx'
import UserCard from '../components/users/UserCard.jsx'

export default function Users() {
  const readers = useResource('users', loadUsers)
  const [search, setSearch] = useState('')

  const filteredUsers = readers.items.filter((user) =>
    normalizeText(`${user.name} ${user.id}`).includes(normalizeText(search)),
  )

  return (
    <div>
      <PageHeading
        eyebrow="Comunidad lectora"
        title="Usuarios y préstamos"
        description="Consulta los lectores registrados y revisa su historial de préstamos bibliotecarios."
      />

      <AsyncState
        status={readers.status}
        error={readers.error}
        onRetry={readers.retry}
      >
        <section className="mb-8 rounded-2xl border border-library-200 bg-white p-5">
          <label htmlFor="user-search" className="mb-3 block font-semibold">
            Buscar usuario
          </label>

          <div className="relative max-w-xl">
            <Search
              size={20}
              className="absolute left-3 top-3.5 text-library-500"
              aria-hidden="true"
            />

            <input
              id="user-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nombre o identificador del usuario"
              className="w-full rounded-xl border border-library-300 py-3 pl-10 pr-4"
            />
          </div>
        </section>

        <p role="status" className="mb-5 text-sm text-library-700">
          {filteredUsers.length} {filteredUsers.length === 1 ? 'usuario encontrado' : 'usuarios encontrados'}
        </p>

        <AsyncState
          status="succeeded"
          isEmpty={filteredUsers.length === 0}
          emptyMessage="No hay usuarios que coincidan con la búsqueda."
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredUsers.map((user) => (
              <UserCard key={user.id} user={user} />
            ))}
          </div>
        </AsyncState>
      </AsyncState>
    </div>
  )
}
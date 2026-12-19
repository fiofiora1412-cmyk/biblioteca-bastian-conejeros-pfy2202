import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { useResource } from '../hooks/useResource.js'
import { loadCatalog, setSelectedGenre } from '../store/slices/booksSlice.js'
import { selectFilteredBooks } from '../store/selectors.js'
import { normalizeText } from '../utils/normalizeText.js'
import PageHeading from '../components/common/PageHeading.jsx'
import AsyncState from '../components/common/AsyncState.jsx'
import BookCard from '../components/books/BookCard.jsx'

export default function Catalog() {
  const catalog = useResource('books', loadCatalog)
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')

  const genre = searchParams.get('genero') || ''
  const filteredBooks = useSelector(selectFilteredBooks)

  useEffect(() => {
    dispatch(setSelectedGenre(genre))
  }, [dispatch, genre])

  const query = normalizeText(search)

  const visibleBooks = filteredBooks.filter((book) =>
    normalizeText(`${book.title} ${book.author} ${book.isbn}`).includes(query),
  )

  function changeGenre(value) {
    setSearchParams(value ? { genero: value } : {})
  }

  return (
    <div>
      <PageHeading
        eyebrow="Nuestra colección"
        title="Catálogo bibliográfico"
        description="Descubre nuevas lecturas y consulta la disponibilidad de nuestros ejemplares."
      />

      <AsyncState
        status={catalog.status}
        error={catalog.error}
        onRetry={catalog.retry}
      >
        <section
          aria-label="Filtros del catálogo"
          className="mb-8 rounded-2xl border border-library-200 bg-white p-5"
        >
          <h2 className="mb-5 flex items-center gap-2 font-bold">
            <SlidersHorizontal size={20} aria-hidden="true" />
            Buscar y filtrar
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="book-search" className="mb-2 block text-sm font-semibold">
                Buscar libro
              </label>

              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-3 top-3.5 text-library-500"
                  aria-hidden="true"
                />

                <input
                  id="book-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Título, autor o ISBN"
                  className="w-full rounded-xl border border-library-300 py-3 pl-10 pr-4"
                />
              </div>
            </div>

            <div>
              <label htmlFor="genre-filter" className="mb-2 block text-sm font-semibold">
                Género literario
              </label>

              <select
                id="genre-filter"
                value={genre}
                onChange={(event) => changeGenre(event.target.value)}
                className="w-full rounded-xl border border-library-300 bg-white p-3"
              >
                <option value="">Todos los géneros</option>

                {catalog.genres.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearch('')
              changeGenre('')
            }}
            className="mt-4 text-sm font-semibold text-library-700 underline"
          >
            Limpiar filtros
          </button>
        </section>

        <p role="status" className="mb-5 text-sm text-library-700">
          {visibleBooks.length} {visibleBooks.length === 1 ? 'libro encontrado' : 'libros encontrados'}
        </p>

        <AsyncState
          status="succeeded"
          isEmpty={visibleBooks.length === 0}
          emptyMessage="Prueba con otro término de búsqueda o género literario."
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </AsyncState>
      </AsyncState>
    </div>
  )
}
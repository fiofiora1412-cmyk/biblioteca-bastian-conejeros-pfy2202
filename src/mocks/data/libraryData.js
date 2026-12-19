export const genres = [
  { id: 'ficcion', name: 'Ficción' },
  { id: 'fantasia', name: 'Fantasía' },
  { id: 'ciencia-ficcion', name: 'Ciencia ficción' },
  { id: 'misterio', name: 'Misterio' },
  { id: 'historia', name: 'Historia' },
  { id: 'desarrollo-personal', name: 'Desarrollo personal' },
]

const titles = {
  ficcion: [
    ['Cien años de soledad', 'Gabriel García Márquez'],
    ['La casa de los espíritus', 'Isabel Allende'],
    ['Rayuela', 'Julio Cortázar'],
    ['Pedro Páramo', 'Juan Rulfo'],
    ['El túnel', 'Ernesto Sabato'],
    ['La tregua', 'Mario Benedetti'],
  ],
  fantasia: [
    ['El hobbit', 'J. R. R. Tolkien'],
    ['El nombre del viento', 'Patrick Rothfuss'],
    ['El último deseo', 'Andrzej Sapkowski'],
    ['La historia interminable', 'Michael Ende'],
    ['Un mago de Terramar', 'Ursula K. Le Guin'],
    ['El camino de los reyes', 'Brandon Sanderson'],
  ],
  'ciencia-ficcion': [
    ['Dune', 'Frank Herbert'],
    ['Fundación', 'Isaac Asimov'],
    ['1984', 'George Orwell'],
    ['Fahrenheit 451', 'Ray Bradbury'],
    ['Un mundo feliz', 'Aldous Huxley'],
    ['Solaris', 'Stanisław Lem'],
  ],
  misterio: [
    ['Asesinato en el Orient Express', 'Agatha Christie'],
    ['El sabueso de los Baskerville', 'Arthur Conan Doyle'],
    ['El nombre de la rosa', 'Umberto Eco'],
    ['La chica del tren', 'Paula Hawkins'],
    ['Perdida', 'Gillian Flynn'],
    ['La verdad sobre el caso Harry Quebert', 'Joël Dicker'],
  ],
  historia: [
    ['Sapiens', 'Yuval Noah Harari'],
    ['SPQR', 'Mary Beard'],
    ['Armas, gérmenes y acero', 'Jared Diamond'],
    ['Historia de Chile', 'Sergio Villalobos'],
    ['Postguerra', 'Tony Judt'],
    ['Los cañones de agosto', 'Barbara W. Tuchman'],
  ],
  'desarrollo-personal': [
    ['Hábitos atómicos', 'James Clear'],
    ['El hombre en busca de sentido', 'Viktor Frankl'],
    ['Inteligencia emocional', 'Daniel Goleman'],
    ['Esencialismo', 'Greg McKeown'],
    ['Enfócate', 'Cal Newport'],
    ['Los siete hábitos de la gente altamente efectiva', 'Stephen Covey'],
  ],
}

function createIsbn(index) {
  const prefix = `978956${String(index).padStart(6, '0')}`

  const sum = [...prefix].reduce(
    (total, digit, position) =>
      total + Number(digit) * (position % 2 === 0 ? 1 : 3),
    0,
  )

  return `${prefix}${(10 - (sum % 10)) % 10}`
}

export const books = genres.flatMap((genre, genreIndex) =>
  titles[genre.id].map(([title, author], index) => {
    const number = genreIndex * 6 + index + 1

    return {
      id: `book-${number}`,
      title,
      author,
      isbn: createIsbn(number),
      genreId: genre.id,
      totalCopies: 2 + (number % 5),
    }
  }),
)

export const users = [
  'Valentina Rojas',
  'Matías González',
  'Camila Soto',
  'Sebastián Muñoz',
  'Fernanda Silva',
  'Diego Morales',
  'Catalina Torres',
  'Nicolás Herrera',
  'Antonia Reyes',
  'Felipe Castro',
  'Isidora Vargas',
  'Joaquín Flores',
].map((name, index) => ({
  id: `user-${index + 1}`,
  name,
}))

export const loans = Array.from({ length: 24 }, (_, index) => {
  const returned = index % 4 === 0

  return {
    id: `loan-${index + 1}`,
    userId: users[index % users.length].id,
    bookId: books[(index * 5) % books.length].id,
    loanDate: '2026-12-01',
    dueDate: '2026-12-29',
    returnDate: returned ? '2026-12-10' : null,
    status: returned ? 'returned' : 'active',
  }
})
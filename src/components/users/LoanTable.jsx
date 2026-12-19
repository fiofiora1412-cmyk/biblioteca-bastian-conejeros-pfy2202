import { Link } from 'react-router-dom'
import { formatDate } from '../../utils/formatDate.js'
import LoanStatus from './LoanStatus.jsx'
import EmptyState from '../common/EmptyState.jsx'

export default function LoanTable({ loans }) {
  if (loans.length === 0) {
    return (
      <EmptyState
        title="Sin préstamos"
        message="No existen préstamos para el filtro seleccionado."
      />
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-library-200">
      <table className="w-full min-w-[760px] text-left text-sm">
        <caption className="sr-only">Historial de préstamos bibliotecarios</caption>

        <thead className="bg-library-900 text-white">
          <tr>
            {['Libro', 'ISBN', 'Fecha de préstamo', 'Vencimiento', 'Devolución', 'Estado'].map((heading) => (
              <th key={heading} scope="col" className="px-5 py-4 font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-library-100 bg-white">
          {loans.map((loan) => (
            <tr key={loan.id} className="hover:bg-library-50">
              <td className="px-5 py-4">
                <Link
                  to={`/catalogo/${loan.book.id}`}
                  className="font-semibold text-library-800 underline"
                >
                  {loan.book.title}
                </Link>

                <p className="mt-1 text-xs text-library-600">
                  {loan.book.author}
                </p>
              </td>

              <td className="px-5 py-4 font-mono text-xs">
                {loan.book.isbn}
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                {formatDate(loan.loanDate)}
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                {formatDate(loan.dueDate)}
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                {formatDate(loan.returnDate)}
              </td>

              <td className="whitespace-nowrap px-5 py-4">
                <LoanStatus status={loan.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
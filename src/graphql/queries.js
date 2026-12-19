export const GET_USERS_WITH_LOANS = `
  query GetUsersWithLoans {
    users {
      id
      name
      loans {
        id
        loanDate
        dueDate
        returnDate
        status
        book {
          id
          title
          author
          isbn
        }
      }
    }
  }
`
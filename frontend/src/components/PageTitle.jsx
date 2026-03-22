import { useEffect } from 'react'

const PageTitle = ({ title }) => {
  useEffect(() => {
    document.title = title ? `${title} | F1 Clone` : 'F1 Clone'
  }, [title])

  return null
}

export default PageTitle
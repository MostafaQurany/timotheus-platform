import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'

import { router } from './app/router'
import { env } from './config/env'

export default function App() {
  useEffect(() => {
    document.title = env.appName
  }, [])

  return <RouterProvider router={router} />
}

import { useEffect } from 'react'
import AppRouter from './routes/AppRouter'
import { useAuthStore } from './store/authStore'

function App() {
  const { initialize } = useAuthStore()

  useEffect(() => {
    // Restore auth state from localStorage on app load (session cookie is still primary)
    initialize()
  }, [initialize])

  return <AppRouter />
}

export default App

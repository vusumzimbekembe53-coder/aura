
import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

const getStoredAuth = () => {
  const token =
    localStorage.getItem('aura-token') ||
    sessionStorage.getItem('aura-token')

  const storedUser =
    localStorage.getItem('aura-user') ||
    sessionStorage.getItem('aura-user')

  let user = null

  try {
    user = storedUser ? JSON.parse(storedUser) : null
  } catch {
    user = null
  }

  // A valid user and token must both exist.
  if (!token || !user) {
    return {
      token: null,
      user: null,
    }
  }

  return { token, user }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getStoredAuth)

  const refreshAuth = () => {
    setAuth(getStoredAuth())
  }

  useEffect(() => {
    window.addEventListener('storage', refreshAuth)
    window.addEventListener('aura-auth-updated', refreshAuth)

    return () => {
      window.removeEventListener('storage', refreshAuth)
      window.removeEventListener('aura-auth-updated', refreshAuth)
    }
  }, [])

  const login = (token, user, rememberMe = true) => {
    // Clear any previous session first.
    localStorage.removeItem('aura-token')
    localStorage.removeItem('aura-user')
    sessionStorage.removeItem('aura-token')
    sessionStorage.removeItem('aura-user')

    const storage = rememberMe ? localStorage : sessionStorage

    storage.setItem('aura-token', token)
    storage.setItem('aura-user', JSON.stringify(user))

    setAuth({ token, user })

    window.dispatchEvent(new Event('aura-auth-updated'))
  }

  const logout = () => {
    localStorage.removeItem('aura-token')
    localStorage.removeItem('aura-user')
    sessionStorage.removeItem('aura-token')
    sessionStorage.removeItem('aura-user')

    setAuth({
      token: null,
      user: null,
    })

    window.dispatchEvent(new Event('aura-auth-updated'))
  }

  const value = {
    user: auth.user,
    token: auth.token,
    isAuthenticated: Boolean(auth.user && auth.token),
    isAdmin: auth.user?.role === 'admin',
    isCustomer: auth.user?.role === 'customer',
    login,
    logout,
    refreshAuth,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }

  return context
}

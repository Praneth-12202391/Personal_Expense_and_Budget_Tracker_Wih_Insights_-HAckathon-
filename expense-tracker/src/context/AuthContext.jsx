import React, { createContext, useContext, useEffect, useState } from 'react'
import * as api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    async function initAuth() {
      const token = api.getToken()
      const session = api.getSession()
      if (token && session) {
        try {
          const profile = await api.getCurrentUser()
          setUser({ ...session, ...profile })
        } catch {
          api.setToken(null)
          api.setSession(null)
          setUser(null)
        }
      }
      setInitializing(false)
    }
    initAuth()
  }, [])

  async function loginUser(email, password) {
    const session = await api.login(email, password)
    setUser(session)
    return session
  }

  async function registerUser(payload) {
    return api.register(payload)
  }

  async function logoutUser() {
    await api.logout()
    setUser(null)
  }

  function refreshUser(updates) {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev))
  }

  const value = {
    user,
    isAuthenticated: !!user,
    initializing,
    loginUser,
    registerUser,
    logoutUser,
    refreshUser
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

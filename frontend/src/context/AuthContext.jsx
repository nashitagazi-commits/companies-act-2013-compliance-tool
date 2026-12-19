import React, { createContext, useContext, useState } from 'react'
import { authService } from '../services/complianceService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
const [user, setUser] = useState(() => {
  try {
    const saved = localStorage.getItem('user')
    const token = localStorage.getItem('accessToken')
    if (!saved || !token) return null
    // Check if token is expired
    const payload = JSON.parse(atob(token.split('.')[1]))
    if (payload.exp * 1000 < Date.now()) {
      localStorage.clear()
      return null
    }
    return JSON.parse(saved)
  } catch {
    localStorage.clear()
    return null
  }
})

  const [loading, setLoading] = useState(false)

  const login = async (email, password) => {
    setLoading(true)
    try {
      const res = await authService.login(email, password)
      const { accessToken, refreshToken } = res.data

      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)

      // Decode user info from JWT token
      const payload = JSON.parse(atob(accessToken.split('.')[1]))
     const userData = { email: payload.sub, role: payload.roles?.[0] || payload.role || 'ADMIN' }

      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
      return { success: true }

    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'An unexpected error occurred'
      }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    setUser(null)
  }

  const hasRole = (role) => user?.role === role

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
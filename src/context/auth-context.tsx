'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { signOut } from 'next-auth/react'
import { User } from '@/types'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  refreshUser: () => Promise<User | null>
  setUser: React.Dispatch<React.SetStateAction<User | null>>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  refreshUser: async () => null,
  setUser: () => {},
  logout: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const res = await fetch('/api/me', { cache: 'no-store' })
      if (!res.ok) {
        setUser(null)
        return null
      }
      const data = await res.json()
      if (data?.success && data.data) {
        setUser(data.data)
        return data.data as User
      } else {
        setUser(null)
        // Clean up any legacy localStorage session remnants
        try {
          localStorage.removeItem('jetswap_active_user')
        } catch {}
        return null
      }
    } catch {
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  const logout = useCallback(async () => {
    try {
      localStorage.removeItem('jetswap_active_user')
    } catch {}
    setUser(null)
    await signOut({ redirect: false })
    if (typeof window !== 'undefined') {
      window.location.href = '/'
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, refreshUser, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

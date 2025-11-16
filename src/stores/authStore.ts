import { create } from 'zustand'
import type { User } from '@/api/types'
import { users } from '@/api/endpoints'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: User | null
  isAuthenticated: boolean
  login: (accessToken: string, refreshToken: string) => void
  logout: () => void
  setUser: (user: User) => void
  hydrateUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  user: null,
  isAuthenticated: !!localStorage.getItem('accessToken'),

  login: (accessToken, refreshToken) => {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
    set({ accessToken, refreshToken, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false })
  },

  setUser: (user) => {
    set({ user })
  },

  hydrateUser: async () => {
    const { isAuthenticated } = get()
    if (isAuthenticated) {
      try {
        const response = await users.getMe()
        set({ user: response.data })
      } catch {
        // Token is invalid, logout
        get().logout()
      }
    }
  },
}))

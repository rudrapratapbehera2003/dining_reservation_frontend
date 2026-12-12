import { create } from 'zustand'
import { authApi } from '../api'

export const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: async () => {
    set({ isLoading: true })
    try {
      const response = await authApi.me()
      const user = response?.data?.user || null
      set({ user, isAuthenticated: Boolean(user), isLoading: false })
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false })
    }
  },

  setUser: (user) => set({ user, isAuthenticated: Boolean(user), isLoading: false }),

  logout: () => set({ user: null, isAuthenticated: false, isLoading: false }),

  isAdmin: () => String(get().user?.role || '').trim().toLowerCase() === 'admin',
  isCustomer: () => String(get().user?.role || '').trim().toLowerCase() === 'customer',
}))

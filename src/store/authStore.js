import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,          // { id, name, email, role }
      isAuthenticated: false,
      isLoading: true,

      // Called on app start
      initialize: () => {
        const { user } = get()
        set({
          isAuthenticated: !!user,
          isLoading: false,
        })
      },

      setUser: (user) => {
        set({
          user,
          isAuthenticated: !!user,
          isLoading: false,
        })
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        })
      },

      // Helpers
      isAdmin: () => get().user?.role === 'admin',
      isCustomer: () => get().user?.role === 'customer' || !get().user?.role,
    }),
    {
      name: 'dinreserve-auth',
      partialize: (state) => ({ user: state.user }), // only persist user
    }
  )
)

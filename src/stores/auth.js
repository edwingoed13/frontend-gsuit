import { defineStore } from 'pinia'
import { authService } from '../services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
    error: null,
  }),

  getters: {
    currentUser: (state) => state.user,
    isLoggedIn: (state) => state.isAuthenticated,
  },

  actions: {
    initializeAuth() {
      const token = localStorage.getItem('token')
      const user = localStorage.getItem('user')

      if (token && user) {
        this.token = token
        this.user = JSON.parse(user)
        this.isAuthenticated = true
      }
    },

    async login(credentials) {
      this.loading = true
      this.error = null

      try {
        const response = await authService.login(credentials)

        // El backend devuelve: { success: true, message: { token: "..." } }
        const token = response.data.message?.token || response.data.token

        if (!token) {
          throw new Error('Token no recibido del servidor')
        }

        this.token = token
        this.user = { email: credentials.email }
        this.isAuthenticated = true

        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify({ email: credentials.email }))

        return { success: true }
      } catch (error) {
        this.error = error.response?.data?.message || error.message || 'Error al iniciar sesión'
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async register(userData) {
      this.loading = true
      this.error = null

      try {
        await authService.register(userData)
        return { success: true }
      } catch (error) {
        this.error = error.response?.data?.message || 'Error al registrar usuario'
        return { success: false, error: this.error }
      } finally {
        this.loading = false
      }
    },

    async fetchProfile() {
      try {
        const response = await authService.getProfile()
        this.user = response.data
        return response.data
      } catch (error) {
        console.error('Error fetching profile:', error)
        return null
      }
    },

    logout() {
      this.user = null
      this.token = null
      this.isAuthenticated = false

      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },

    clearError() {
      this.error = null
    }
  }
})
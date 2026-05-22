import { defineStore } from 'pinia'
import api from '../services/api'

const CURRENT_USER_KEY = 'gk_project_current_user'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null
  }),

  actions: {
    async register(payload) {
      const { data: existing } = await api.get('/users', {
        params: { email: payload.email }
      })

      if (existing.length > 0) {
        throw new Error('Email đã tồn tại')
      }

      const newUser = {
        ten: payload.fullname,
        email: payload.email,
        matkhau: payload.password,
        sodt: payload.phone,
        diachi: payload.address || ''
      }

      const { data: created } = await api.post('/users', newUser)

      const currentUser = {
        id: created.id,
        name: created.ten,
        email: created.email,
        phone: created.sodt,
        address: created.diachi || ''
      }
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser))
      this.user = currentUser
    },

    async login(payload) {
      const { data: users } = await api.get('/users', {
        params: { email: payload.email }
      })

      const found = users.find(
        user => user.email === payload.email && user.matkhau === payload.password
      )

      if (!found) {
        throw new Error('Email hoặc mật khẩu không đúng')
      }

      const currentUser = {
        id: found.id,
        name: found.ten,
        email: found.email,
        phone: found.sodt,
        address: found.diachi || ''
      }

      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser))
      this.user = currentUser
    },

    restoreSession() {
      const stored = localStorage.getItem(CURRENT_USER_KEY)
      if (stored) {
        this.user = JSON.parse(stored)
      }
    },

    logout() {
      this.user = null
      localStorage.removeItem(CURRENT_USER_KEY)
    }
  }
})

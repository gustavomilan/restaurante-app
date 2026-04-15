import { create } from 'zustand'

interface Usuario {
  id: string
  nome: string
  email: string
  role: 'ADMIN' | 'GARCOM'
}

interface AuthStore {
  usuario: Usuario | null
  token: string | null
  setAuth: (usuario: Usuario, token: string) => void
  logout: () => void
  isAdmin: () => boolean
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  usuario: JSON.parse(localStorage.getItem('usuario') || 'null'),
  token: localStorage.getItem('token'),

  setAuth: (usuario, token) => {
    localStorage.setItem('token', token)
    localStorage.setItem('usuario', JSON.stringify(usuario))
    set({ usuario, token })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    set({ usuario: null, token: null })
  },

  isAdmin: () => get().usuario?.role === 'ADMIN',
}))
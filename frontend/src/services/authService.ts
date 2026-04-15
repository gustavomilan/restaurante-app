import api from './api'

interface LoginDto {
  email: string
  senha: string
}

export const authService = {
  login: async (dto: LoginDto) => {
    const { data } = await api.post('/auth/login', dto)
    return data
  },
}
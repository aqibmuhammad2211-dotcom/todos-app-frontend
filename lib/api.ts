import axios from 'axios'
import { Todo, CreateTodoInput, UpdateTodoInput } from './types'
import { getToken, removeToken } from './auth'

const api = axios.create({
  baseURL: '/backend/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach Bearer token to every request
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401, clear token and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      removeToken()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const todosApi = {
  getAll: async (): Promise<Todo[]> => {
    const { data } = await api.get('/todos')
    return data.data
  },

  getById: async (id: string): Promise<Todo> => {
    const { data } = await api.get(`/todos/${id}`)
    return data.data
  },

  create: async (input: CreateTodoInput): Promise<Todo> => {
    const { data } = await api.post('/todos', input)
    return data.data
  },

  update: async (id: string, input: UpdateTodoInput): Promise<Todo> => {
    const { data } = await api.put(`/todos/${id}`, input)
    return data.data
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/todos/${id}`)
  },
}

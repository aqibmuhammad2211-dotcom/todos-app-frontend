import axios from 'axios'

const authApi = axios.create({
  baseURL: '/backend/api',
  headers: { 'Content-Type': 'application/json' },
})

export interface LoginInput {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface LoginResponse {
  success: boolean
  token: string
  user: AuthUser
}

export async function loginRequest(input: LoginInput): Promise<LoginResponse> {
  const { data } = await authApi.post<LoginResponse>('/auth/login', input)
  return data
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

export function setToken(token: string): void {
  localStorage.setItem('token', token)
}

export function removeToken(): void {
  localStorage.removeItem('token')
}

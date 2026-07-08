import axios from 'axios'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export type User = {
  id: string
  email: string
  roleId?: string
  status?: string
  deleted?: boolean
  name?: string
}

export const authClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:1010/api',
  withCredentials: true,
  timeout: 15000,
})

const getAccessToken = (): string | null => {
  const match = document.cookie.match(/(?:^|;\s*)accessToken=([^;]*)/)
  return match ? match[1] : null
}

export const getAuthConfig = () => {
  const token = getAccessToken()
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {}
}

export async function login(email: string, password: string): Promise<string | null> {
  const response = await authClient.post('/auth/login', { email, password })
  
  const accessToken = response.data?.accessToken 
                   || response.data?.token 
                   || response.data?.data?.accessToken
  
  if (accessToken) {
    document.cookie = `accessToken=${accessToken}; path=/; max-age=86400; SameSite=Strict`
  }
  
  return accessToken
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const config = getAuthConfig()
    const response = await authClient.get<User>('/auth/me', config)
    return response.data
  } catch (error: any) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      return null
    }
    throw error
  }
}

export async function logoutUser(): Promise<void> {
  const config = getAuthConfig()
  await authClient.post('/auth/logout', {}, config)
  
  // Clear token on logout
  document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC'
}

let queryClient: ReturnType<typeof useQueryClient> | null = null

export function useAuth() {
  const qc = useQueryClient()
  queryClient = qc // for interceptor

  const { data: user, isLoading, error } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  })

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      login(email, password),
    onSuccess: () => {
      // accessToken saved to cookie + Bearer added automatically by interceptor
      qc.invalidateQueries({ queryKey: ['auth', 'me'] })
    },
  })

  const logoutMutation = useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC'
      qc.setQueryData(['auth', 'me'], null)
      qc.invalidateQueries({ queryKey: ['auth', 'me'] })
    },
  })

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  }
}

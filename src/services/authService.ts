import { apiClient } from './apiClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export type User = {
  id: string;
  email: string;
  role?: string;
  roleId?: string;
  status?: string;
  deleted?: boolean;
  name?: string;
  accountId?: string;      // Bổ sung
  oneSignalHash?: string;  // Bổ sung
};
export async function login(email: string, password: string): Promise<string | null> {
  const response = await apiClient.post('/auth/login', { email, password });

  const accessToken = response.data?.accessToken
    || response.data?.token
    || response.data?.data?.accessToken;

  if (accessToken) {
    document.cookie = `accessToken=${accessToken}; path=/; max-age=86400; SameSite=Strict`;
  }

  return accessToken;
}

export async function getCurrentUser(): Promise<User | null> {
  if (!document.cookie.includes('accessToken=')) {
    return null;
  }

  try {
    const { data } = await apiClient.get<User>('/auth/me');
    return data;
  } catch (error: any) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC';
      return null;
    }
    throw error;
  }
}

export async function logoutUser(): Promise<void> {
  await apiClient.post('/auth/logout');
  document.cookie = 'accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC';
}

export const authService = {
  login,
  getCurrentUser,
  logout: logoutUser,
};

export function useAuth() {
  const qc = useQueryClient();

  const { data: user, isLoading: queryIsLoading, error, isFetching } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      login(email, password),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      qc.setQueryData(['auth', 'me'], null);
      qc.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });

  return {
      user,
      accountId: user?.accountId || user?.id, // Tự động lấy id nếu accountId bị rỗng
      oneSignalHash: user?.oneSignalHash || localStorage.getItem('oneSignalHash'), // Lấy thêm từ localStorage dự phòng
      isAuthenticated: !!user && !error,
      isAdmin: user?.role === 'ADMIN' || user?.roleId === 'ADMIN',
      isTeacher: user?.role === 'TEACHER' || user?.roleId === 'TEACHER',
      isLoading: queryIsLoading || isFetching,
      error,
      login: loginMutation.mutateAsync,
      logout: logoutMutation.mutateAsync,
      isLoggingIn: loginMutation.isPending,
      isLoggingOut: logoutMutation.isPending,
    };
}
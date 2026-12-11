import { request } from './client';
import type { AuthUser } from '@/types';

interface AuthResult { token: string; user: AuthUser }

export const authApi = {
  login: (body: { email: string; password: string }) => request<AuthResult>('/auth/login', { method: 'POST', body }),
  register: (body: { name: string; email: string; password: string; role: 'user' | 'agent' }) =>
    request<AuthResult>('/auth/register', { method: 'POST', body }),
  logout: () => request<null>('/auth/logout', { method: 'POST' }),
  me: () => request<{ user: AuthUser }>('/auth/me'),
  updateProfile: (body: { name: string; email: string; phone: string; license: string }) =>
    request<{ user: AuthUser }>('/auth/me', { method: 'PUT', body }),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    request<null>('/auth/me/password', { method: 'PUT', body }),
};

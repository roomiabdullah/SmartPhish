/**
 * Auth API — Login, Register, Profile
 */

import client from './client';
import type { User, AuthTokens } from '../types';

export const authAPI = {
  login: (email: string, password: string) =>
    client.post<AuthTokens>('/auth/login/', { email, password }),

  register: (data: {
    email: string;
    username: string;
    first_name: string;
    last_name: string;
    password: string;
    password_confirm: string;
  }) => client.post('/auth/register/', data),

  getProfile: () =>
    client.get<User>('/auth/profile/'),

  refreshToken: (refresh: string) =>
    client.post<{ access: string }>('/auth/token/refresh/', { refresh }),

  getUsers: () =>
    client.get<User[]>('/auth/users/'),

  updateUser: (id: number, data: Partial<User>) =>
    client.patch<User>(`/auth/users/${id}/`, data),
};

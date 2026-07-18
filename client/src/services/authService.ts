import type { User } from '../types';
import { ApiError, api } from './http';

export interface RegisterInput {
  name: string;
  email: string;
  studentNumber: string;
  campus: string;
  programme: string;
  phone?: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function register(input: RegisterInput): Promise<User> {
  const data = await api<{ user: User }>('/auth/register', {
    method: 'POST',
    body: input,
  });
  return data.user;
}

export async function login(input: LoginInput): Promise<User> {
  const data = await api<{ user: User }>('/auth/login', {
    method: 'POST',
    body: input,
  });
  return data.user;
}

export async function logout(): Promise<void> {
  await api<{ loggedOut: boolean }>('/auth/logout', { method: 'POST' });
}

/** Returns the signed-in user, or null when there is no valid session. */
export async function getMe(): Promise<User | null> {
  try {
    const data = await api<{ user: User }>('/auth/me');
    return data.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

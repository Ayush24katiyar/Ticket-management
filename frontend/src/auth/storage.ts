import type { AuthUser } from '../types/auth';

const TOKEN_KEY = 'ticket.token';
const USER_KEY = 'ticket.user';

export interface StoredSession {
  token: string;
  user: AuthUser;
}

export function readToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function readSession(): StoredSession | null {
  const token = readToken();
  const rawUser = localStorage.getItem(USER_KEY);
  if (!token || !rawUser) return null;

  try {
    return { token, user: JSON.parse(rawUser) as AuthUser };
  } catch {
    clearSession();
    return null;
  }
}

export function saveSession(session: StoredSession): void {
  localStorage.setItem(TOKEN_KEY, session.token);
  localStorage.setItem(USER_KEY, JSON.stringify(session.user));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

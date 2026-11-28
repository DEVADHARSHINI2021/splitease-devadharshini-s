export const TOKEN_KEY = 'token';

const BASE_URL = (
  (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:5000'
).replace(/\/+$/, '');

export const NETWORK_ERROR = 'Cannot reach the server. Please try again.';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // storage unavailable; session only
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export interface ApiUser {
  _id: string;
  name: string;
  email: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Handles 401 on data routes: clears the token and sends the user to Log in. */
function handleUnauthorized() {
  clearToken();
  if (!window.location.pathname.startsWith('/login')) {
    window.location.assign('/login');
  }
}

const isAuthForm = (path: string) =>
  path === '/api/auth/login' || path === '/api/auth/register' || path === '/api/auth/google';

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(NETWORK_ERROR, 0);
  }

  const data = await res.json().catch(() => null);

  if (res.status === 401 && !isAuthForm(path)) {
    handleUnauthorized();
    throw new ApiError('Please log in to continue.', 401);
  }

  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : 'Something went wrong. Please try again.';
    throw new ApiError(message, res.status);
  }

  return data as T;
}

export interface AuthResponse {
  token: string;
  user: ApiUser;
}

export const authApi = {
  register: (name: string, email: string, password: string) =>
    api<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
  login: (email: string, password: string) =>
    api<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  google: (credential: string) =>
    api<AuthResponse>('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    }),
  me: () => api<{ user: ApiUser }>('/api/auth/me'),
};

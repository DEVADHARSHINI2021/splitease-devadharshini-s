import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

export interface DemoUser {
  displayName: string;
  email: string;
}

interface AuthState {
  user: DemoUser | null;
  signIn: (user: DemoUser) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);

  const signIn = (next: DemoUser) => setUser(next);
  const signOut = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

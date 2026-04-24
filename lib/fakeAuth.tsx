import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

// Stub auth for the pre-week-3 build. Swap to real Supabase session in week 3.
// Keep the public surface (useAuth().user / signIn / signOut) so screens don't
// need to change when real auth lands.

export type PaceLevel = 'casual' | 'moderate' | 'fast' | 'elite';

export type AuthUser = {
  id: string;
  handle: string;
  displayName: string;
  bio?: string;
  city?: string;
  paceLevel?: PaceLevel;
  avatarUrl?: string;
  onboarded: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  signIn: (seed?: Partial<AuthUser>) => void;
  signOut: () => void;
  completeOnboarding: (p: { city: string; paceLevel: PaceLevel }) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      signIn: (seed) =>
        setUser({
          id: 'stub-me',
          handle: 'runner_you',
          displayName: 'You',
          avatarUrl: 'https://i.pravatar.cc/150?img=5',
          onboarded: false,
          ...seed,
        }),
      signOut: () => setUser(null),
      completeOnboarding: ({ city, paceLevel }) =>
        setUser((u) => (u ? { ...u, city, paceLevel, onboarded: true } : u)),
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

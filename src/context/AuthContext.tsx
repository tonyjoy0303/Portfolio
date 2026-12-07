import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { apiUrl } from '../utils/apiUrl';

export interface AuthAdmin {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  createdAt: string;
}

interface AuthStatusResponse {
  configured: boolean;
  authenticated: boolean;
  admin: AuthAdmin | null;
}

interface AuthActionResult {
  success: boolean;
  error?: string;
  admin?: AuthAdmin;
}

interface AuthContextType {
  token: string | null;
  admin: AuthAdmin | null;
  isAuthenticated: boolean;
  configured: boolean;
  authLoading: boolean;
  refreshAuthStatus: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  // Keep Bearer token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AuthAdmin | null>(null);
  const [configured, setConfigured] = useState<boolean>(true);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const refreshAuthStatus = useCallback(async (overrideToken?: string | null) => {
    try {
      const activeToken = overrideToken !== undefined ? overrideToken : token;
      const headers: Record<string, string> = {};
      if (activeToken) {
        headers.Authorization = `Bearer ${activeToken}`;
      }
      const res = await fetch(apiUrl('/api/auth/status'), { headers });
      if (!res.ok) throw new Error('Failed to check auth status');
      const json: AuthStatusResponse = await res.json();
      setConfigured(json.configured);
      if (activeToken && !json.authenticated) {
        setToken(null);
        setAdmin(null);
      } else if (json.authenticated && json.admin) {
        setAdmin(json.admin);
      }
    } catch (err) {
      console.error('Auth status check failed:', err);
    } finally {
      setAuthLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshAuthStatus();
  }, [refreshAuthStatus]);

  const signOut = useCallback(async () => {
    const activeToken = token;
    setToken(null);
    setAdmin(null);
    try {
      if (activeToken) {
        await fetch(apiUrl('/api/auth/signout'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${activeToken}` },
        });
      }
    } catch {
      // Ignore network errors during sign out
    }
  }, [token]);

  // Ensure whenever the user leaves /admin, the session is cleared so opening /admin is always logged out by default
  useEffect(() => {
    if (location.pathname !== '/admin' && token) {
      signOut();
    }
  }, [location.pathname, token, signOut]);

  const signIn = async (email: string, password: string): Promise<AuthActionResult> => {
    try {
      const res = await fetch(apiUrl('/api/auth/signin'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        return { success: false, error: json.error || 'Failed to sign in.' };
      }
      setToken(json.token);
      setAdmin(json.admin);
      await refreshAuthStatus(json.token);
      return { success: true, admin: json.admin };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error while signing in.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        admin,
        isAuthenticated: Boolean(token && admin),
        configured,
        authLoading,
        refreshAuthStatus: () => refreshAuthStatus(),
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

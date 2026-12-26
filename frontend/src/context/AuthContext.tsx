import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "../types";
import { apiFetch, bootstrapAuth, setAccessToken, logout as apiLogout } from "../services/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  ready: boolean;   // true once bootstrapAuth finished
}

const AuthContext = createContext<AuthContextType | null>(null);


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // on mount: try to restore session from the httpOnly cookie
  useEffect(() => {
    (async () => {
      const ok = await bootstrapAuth();
      if (ok) {
        // token is now in memory; fetch the current user with it
        try {
          const me = await apiFetch("/auth/me");
          setUser(me);
        } catch {
          setUser(null);
        }
      }
      setReady(true);
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAccessToken(data.token);        // memory only
    setTokenState(data.token);
    setUser(data.user);                // if backend returns user; else fetch /auth/me
  };

  const register = async (email: string, password: string) => {
    await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    await login(email, password);
  };

  const logout = async () => {
    await apiLogout();                 // clears cookie server-side + memory
    setTokenState(null);
    setUser(null);
  };


  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, ready }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

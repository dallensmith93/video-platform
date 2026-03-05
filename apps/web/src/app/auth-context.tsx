import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { login as loginApi, logout as logoutApi, me, register as registerApi } from "../lib/api";
import { clearToken, getToken, setToken } from "../lib/auth";

type User = { id: number; email: string };

type AuthContextValue = {
  user: User | null;
  loadingSession: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoadingSession(false);
      return;
    }
    me()
      .then((u) => setUser(u))
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setLoadingSession(false));
  }, []);

  async function login(email: string, password: string) {
    const res = await loginApi(email, password);
    setToken(res.accessToken);
    const u = await me();
    setUser(u);
  }

  async function signup(email: string, password: string) {
    const res = await registerApi(email, password);
    setToken(res.accessToken);
    const u = await me();
    setUser(u);
  }

  async function logout() {
    try {
      await logoutApi();
    } catch {
      // Ignore server errors; clear local session regardless.
    }
    clearToken();
    setUser(null);
  }

  const value = useMemo(() => ({ user, loadingSession, login, signup, logout }), [user, loadingSession]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
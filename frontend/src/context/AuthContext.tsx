import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { api, setToken } from "../api/client";
import type { AuthResponse, User } from "../api/types";

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORED_USER_KEY = "user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    // Restore session on page refresh — otherwise every reload would boot
    // the user back to the login screen despite still having a valid token.
    const raw = localStorage.getItem(STORED_USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  });

  const applyAuth = useCallback((data: AuthResponse) => {
    setToken(data.token);
    localStorage.setItem(STORED_USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await api.post<AuthResponse>("/api/auth/login", { email, password });
      applyAuth(data);
    },
    [applyAuth]
  );

  const register = useCallback(
    async (email: string, password: string, name: string) => {
      const data = await api.post<AuthResponse>("/api/auth/register", { email, password, name });
      applyAuth(data);
    },
    [applyAuth]
  );

  const logout = useCallback(() => {
    setToken(null);
    localStorage.removeItem(STORED_USER_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

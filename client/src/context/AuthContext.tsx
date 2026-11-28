import React, { createContext, useContext, useState, useEffect } from "react";
import { api, setAccessToken } from "../services/api";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "CONSUMER" | "ADMIN" | "SUPPORT_REVIEWER";
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string, role?: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Initial session restoration via /auth/refresh
  useEffect(() => {
    async function restoreSession() {
      try {
        const res = await api.post("/auth/refresh");
        const token = res.data.data.accessToken;
        setAccessToken(token);

        const meRes = await api.get("/auth/me");
        setUser(meRes.data.data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    restoreSession();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post("/auth/login", { email, password });
    const { user: authUser, accessToken } = res.data.data;
    setAccessToken(accessToken);
    setUser(authUser);
  };

  const register = async (name: string, email: string, password: string, role = "CONSUMER") => {
    const res = await api.post("/auth/register", { name, email, password, role });
    const { user: authUser, accessToken } = res.data.data;
    setAccessToken(accessToken);
    setUser(authUser);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

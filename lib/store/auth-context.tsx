"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { User } from "@/lib/types";
import { users } from "@/lib/mock-data/users";

const STORAGE_KEY = "loubus.currentUserId";

interface AuthContextValue {
  currentUser: User | null;
  loading: boolean;
  loginAs: (userId: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedId = window.localStorage.getItem(STORAGE_KEY);
    const found = storedId ? users.find((u) => u.id === storedId) ?? null : null;
    setCurrentUser(found);
    setLoading(false);
  }, []);

  const loginAs = (userId: string) => {
    const found = users.find((u) => u.id === userId) ?? null;
    setCurrentUser(found);
    if (found) window.localStorage.setItem(STORAGE_KEY, found.id);
  };

  const logout = () => {
    setCurrentUser(null);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, loginAs, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}

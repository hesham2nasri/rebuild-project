import { createContext, useContext, useState, ReactNode } from "react";
import { authApi } from "../API/authApi";
import type { User } from "../types";

type Ctx = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  isSuperAdmin: boolean;
};

const AuthContext = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() =>
    JSON.parse(localStorage.getItem("user") || "null"),
  );

  const save = (u: User, t: string) => {
    localStorage.setItem("token", t);
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
  };

  async function login(email: string, password: string) {
    const { data } = await authApi.login({ email, password });
    save(data.user, data.token);
  }

  async function register(data: any) {
    await authApi.register(data);
  }

  function logout() {
    localStorage.clear();
    setUser(null);
    location.href = "/login";
  }

  const isSuperAdmin = user?.role === "SuperAdmin";
  const isAdmin = user?.role === "Admin" || isSuperAdmin;

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, isAdmin, isSuperAdmin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext)!;

import React, { createContext, useContext, useEffect, useState } from "react";
import type { User } from "../pages/types";
import API, { setAuthToken } from "../api/axios";

type AuthCtx = {
  user: User | null;
  token: string | null;
  login: (emailOrUsername: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => Promise<User>;
};

const AuthContext = createContext<AuthCtx | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const s = localStorage.getItem("user");
    return s ? JSON.parse(s) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));

  useEffect(() => {
    setAuthToken(token || undefined);
  }, [token]);

  const login = async (emailOrUsername: string, password: string) => {
    try {
      const res = await API.post("/auth/login", { emailOrUsername, password });
      const { token: t, user: u } = res.data;
      setToken(t);
      setUser(u);
      localStorage.setItem("token", t);
      localStorage.setItem("user", JSON.stringify(u));
      setAuthToken(t);
    } catch (err: any) {
      const serverMessage = err?.response?.data?.message;
      throw new Error(serverMessage || err?.message || "Login failed");
    }
  };

  const register = async (email: string, username: string, password: string) => {
    try {
      const res = await API.post("/auth/register", { email, username, password });
      const { token: t, user: u } = res.data;
      setToken(t);
      setUser(u);
      localStorage.setItem("token", t);
      localStorage.setItem("user", JSON.stringify(u));
      setAuthToken(t);
    } catch (err: any) {
      const serverMessage = err?.response?.data?.message;
      throw new Error(serverMessage || err?.message || "Registration failed");
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuthToken(undefined);
  };

  const updateProfile = async (updates: Partial<User>) => {
    try {
      const res = await API.put("/users/me", updates);
      const updatedUser: User = res.data;
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      return updatedUser;
    } catch (err: any) {
      console.error("updateProfile error", err);
      const serverMessage = err?.response?.data?.message;
      throw new Error(serverMessage || err?.message || "Failed to update profile");
    }
  };

  return <AuthContext.Provider value={{ user, token, login, register, logout, updateProfile }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

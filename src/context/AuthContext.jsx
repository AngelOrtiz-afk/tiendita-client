import React from "react";
import { createContext, useContext, useMemo, useState } from "react";
import { login as requestLogin } from "../api/auth";
import { clearTokens, getAccessToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getAccessToken()));
  const login = async (username, password) => {
    const tokens = await requestLogin(username, password);
    // localStorage es un tradeoff aceptado para este curso; producción debería usar una estrategia más segura.
    localStorage.setItem("tiendita_access", tokens.access);
    localStorage.setItem("tiendita_refresh", tokens.refresh);
    setIsAuthenticated(true);
    return tokens;
  };
  const logout = () => {
    clearTokens();
    setIsAuthenticated(false);
  };
  const value = useMemo(() => ({ isAuthenticated, login, logout }), [isAuthenticated]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

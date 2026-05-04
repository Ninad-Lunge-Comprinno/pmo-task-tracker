import { createContext, useContext, useMemo, useState } from "react";
import { apiRequest } from "../api/http.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("pmo_token"));
  const [user, setUser] = useState(() => {
    const value = localStorage.getItem("pmo_user");
    return value ? JSON.parse(value) : null;
  });

  const login = async (email, password) => {
    const payload = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    localStorage.setItem("pmo_token", payload.token);
    localStorage.setItem("pmo_user", JSON.stringify(payload.user));
    setToken(payload.token);
    setUser(payload.user);
  };

  const logout = () => {
    localStorage.removeItem("pmo_token");
    localStorage.removeItem("pmo_user");
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ token, user, login, logout }), [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

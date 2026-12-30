import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "../api/client";
import { useToast } from "./ToastContext";

// Real auth backed by the FastAPI service: signup/login hit the API,
// which hashes passwords server-side and returns a JWT. The token is
// kept in localStorage (so a refresh stays logged in); the user's
// profile is fetched fresh from /auth/me whenever we have a token.

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then((u) => setUser(u))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const signup = async ({ name, email, phone, password }) => {
    try {
      const res = await api.signup({ name, email, phone, password });
      setToken(res.access_token);
      setUser(res.user);
      showToast(`Welcome to VYBE, ${res.user.name.split(" ")[0]}!`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || "Signup failed." };
    }
  };

  const login = async ({ email, password }) => {
    try {
      const res = await api.login({ email, password });
      setToken(res.access_token);
      setUser(res.user);
      showToast(`Welcome back, ${res.user.name.split(" ")[0]}!`);
      return { ok: true, user: res.user };
    } catch (err) {
      return { ok: false, error: err.message || "Invalid email or password." };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    showToast("Logged out successfully");
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, loading, signup, login, logout, isAdmin: !!user?.is_admin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

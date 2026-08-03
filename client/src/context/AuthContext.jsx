/**
 * AuthContext.jsx — Simplified Authentication (No Email Verification)
 *
 * Supports:
 *   register()  — create account immediately, redirect to login
 *   login()     — standard email + password login, returns JWT
 *   logout()    — clear session
 *   updateUser() — update cached user in localStorage
 */
import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { getUserProfile } from "../utils/profileStorage";

const AuthContext = createContext(null);

/* ── API instance ─────────────────────────────────────────────────── */
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

/* ── Attach JWT to every request ─────────────────────────────────── */
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* ── Log 5xx errors (dev aid) ────────────────────────────────────── */
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status >= 500) {
      console.error(`[API] ${err.response.status} ${err.config?.method?.toUpperCase()} ${err.config?.url}`, err.response.data);
    } else if (err.request && !err.response) {
      console.error("[API] No response — is the backend running on port 5000?", err.message);
    }
    return Promise.reject(err);
  }
);

const TOKEN_KEY = "token";
const USER_KEY  = "user";

/* ══════════════════════════════════════════════════════════════════ */
export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(null);
  const [loading, setLoading] = useState(true);

  /* ── Restore session on mount ─────────────────────────────────── */
  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser  = localStorage.getItem(USER_KEY);
    if (storedToken && storedUser) {
      try {
        const parsed  = JSON.parse(storedUser);
        const profile = getUserProfile(parsed.email);
        setToken(storedToken);
        setUser({ ...parsed, profile });
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    }
    setLoading(false);
  }, []);

  /* ── Internal: persist session ───────────────────────────────── */
  const _setSession = (userData, authToken) => {
    const profile = getUserProfile(userData.email);
    const merged  = { ...userData, profile };
    setUser(merged);
    setToken(authToken);
    localStorage.setItem(TOKEN_KEY, authToken);
    localStorage.setItem(USER_KEY, JSON.stringify(merged));
  };

  /* ── register ────────────────────────────────────────────────── */
  /**
   * Create a new account. No OTP or email verification required.
   * On success, backend returns 201 and frontend redirects to /login.
   *
   * @returns {{ success: true }
   *          | { success: false, error: string }}
   */
  const register = async ({ name, email, password }) => {
    try {
      await API.post("/auth/register", { name, email, password });
      return { success: true };
    } catch (err) {
      if (!err.response) {
        return { success: false, error: "Cannot connect to the server. Make sure the backend is running." };
      }
      const { data: d } = err.response;
      return { success: false, error: d?.message || "Registration failed. Please try again." };
    }
  };

  /* ── login ───────────────────────────────────────────────────── */
  /**
   * @returns {{ success: true }
   *          | { success: false, error: string, notFound?: boolean, wrongPassword?: boolean }}
   */
  const login = async (email, password) => {
    try {
      const { data } = await API.post("/auth/login", { email, password });
      _setSession(data.user, data.token);
      return { success: true };
    } catch (err) {
      if (!err.response) {
        return { success: false, error: "Cannot connect to the server. Make sure the backend is running." };
      }
      const { data: d } = err.response;
      return {
        success:       false,
        error:         d?.message || "Login failed. Please check your credentials.",
        notFound:      d?.notFound      || false,
        wrongPassword: d?.wrongPassword || false,
      };
    }
  };

  /* ── logout ──────────────────────────────────────────────────── */
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  /* ── updateUser ──────────────────────────────────────────────── */
  const updateUser = (updatedData) => {
    const merged = { ...user, ...updatedData };
    setUser(merged);
    localStorage.setItem(USER_KEY, JSON.stringify(merged));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        register,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export default AuthContext;

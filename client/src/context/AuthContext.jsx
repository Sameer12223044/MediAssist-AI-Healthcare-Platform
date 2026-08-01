import { createContext, useContext, useState, useEffect } from "react";
import { getUserProfile } from "../utils/profileStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper: derive a display name from an email address.
  // e.g. "john.doe@gmail.com" → "John Doe", "sam123@mail.com" → "Sam123"
  const deriveNameFromEmail = (email = "") => {
    const raw = email.split("@")[0];
    return (
      raw
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .trim() || "User"
    );
  };

  // Stale placeholder names left over from the original hardcoded demo.
  // Any session carrying one of these will be auto-healed on load.
  const STALE_NAMES = new Set(["Alex Johnson", "Demo User", "Guest", "User", ""]);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser  = localStorage.getItem("user");

    if (storedToken && storedUser) {
      try {
        let parsed = JSON.parse(storedUser);

        // Auto-heal: if the stored name is a known placeholder, replace it
        // with a proper name derived from the email — no logout required.
        if (!parsed.name || STALE_NAMES.has(parsed.name)) {
          parsed = { ...parsed, name: deriveNameFromEmail(parsed.email) };
        }

        const savedProfile = getUserProfile(parsed.email);
        parsed = { ...parsed, profile: savedProfile };
        localStorage.setItem("user", JSON.stringify(parsed));

        setToken(storedToken);
        setUser(parsed);
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const login = (userData, authToken) => {
    const profile = getUserProfile(userData.email);
    const merged = { ...userData, profile };
    setUser(merged);
    setToken(authToken);
    localStorage.setItem("token", authToken);
    localStorage.setItem("user", JSON.stringify(merged));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const updateUser = (updatedData) => {
    const merged = { ...user, ...updatedData };
    setUser(merged);
    localStorage.setItem("user", JSON.stringify(merged));
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, logout, updateUser, isAuthenticated: !!token }}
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

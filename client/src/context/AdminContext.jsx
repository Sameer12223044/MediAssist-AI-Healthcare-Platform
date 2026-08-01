import { createContext, useContext, useState, useCallback } from "react";

const AdminContext = createContext(null);

/* ── Roles ──────────────────────────────────────────────────── */
export const ROLES = {
  ADMIN:  "admin",
  EDITOR: "editor",
};

export const ROLE_LABELS = {
  admin:  "Admin",
  editor: "Editor",
};

export const ROLE_COLORS = {
  admin:  { bg: "rgba(6,182,212,0.12)",  color: "#06b6d4", border: "rgba(6,182,212,0.25)" },
  editor: { bg: "rgba(34,197,94,0.12)",  color: "#22c55e", border: "rgba(34,197,94,0.25)" },
};

/* Role permissions */
export const ROLE_PERMISSIONS = {
  admin:  ["all"],
  editor: ["dashboard", "blogs", "faqs"],
};

export function canAccess(role, section) {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes("all") || perms.includes(section);
}

/* ── Demo accounts ──────────────────────────────────────────── */
const DEMO_ACCOUNTS = [
  { email: "admin@mediassist.ai",  password: "Admin@123",  role: ROLES.ADMIN,  name: "Admin User"     },
  { email: "editor@mediassist.ai", password: "Editor@123", role: ROLES.EDITOR, name: "Content Editor" },
];

const LS_TOKEN = "mediassist_admin_token";
const LS_USER  = "mediassist_admin_user";

/* ── Synchronous localStorage read ─────────────────────────────
   Reading auth state synchronously in useState() initializer
   eliminates ALL race conditions:
   - No useEffect needed
   - No loading=true flash
   - React 18 StrictMode safe (effects not involved)
   - Auth is correct on FIRST render, always
──────────────────────────────────────────────────────────────── */
function readPersistedAuth() {
  try {
    const token = localStorage.getItem(LS_TOKEN);
    const raw   = localStorage.getItem(LS_USER);
    if (token && raw) {
      const user = JSON.parse(raw);
      // Basic sanity check — must have email and role
      if (user && user.email && user.role) {
        return { token, user };
      }
    }
  } catch {
    // Corrupted data — clear it
    try {
      localStorage.removeItem(LS_TOKEN);
      localStorage.removeItem(LS_USER);
    } catch { /**/ }
  }
  return { token: null, user: null };
}

/* ── Provider ───────────────────────────────────────────────── */
export function AdminProvider({ children }) {
  // Initialize SYNCHRONOUSLY — state is correct on frame 1, no flicker possible
  const [adminUser,  setAdminUser]  = useState(() => readPersistedAuth().user);
  const [adminToken, setAdminToken] = useState(() => readPersistedAuth().token);

  /* Login — returns true on success, or an error string */
  const adminLogin = useCallback((email, password) => {
    const account = DEMO_ACCOUNTS.find(
      (a) =>
        a.email.toLowerCase() === email.trim().toLowerCase() &&
        a.password === password
    );
    if (!account) return "Invalid credentials. Check email and password.";

    const token = `admin-token-${account.role}-${Date.now()}`;
    const user  = { name: account.name, email: account.email, role: account.role };

    // Persist to localStorage FIRST, then update state
    // This order ensures a page refresh right after login also works
    try {
      localStorage.setItem(LS_TOKEN, token);
      localStorage.setItem(LS_USER,  JSON.stringify(user));
    } catch { /**/ }

    setAdminToken(token);
    setAdminUser(user);

    activityLog(`${user.name} logged in as ${ROLE_LABELS[user.role]}`);
    return true;
  }, []);

  /* Logout */
  const adminLogout = useCallback(() => {
    if (adminUser) {
      activityLog(`${adminUser.name} logged out`);
    }
    try {
      localStorage.removeItem(LS_TOKEN);
      localStorage.removeItem(LS_USER);
    } catch { /**/ }
    setAdminToken(null);
    setAdminUser(null);
  }, [adminUser]);

  /* Update admin user profile fields */
  const updateAdmin = useCallback((updatedUser) => {
    const next = { ...adminUser, ...updatedUser };
    try {
      localStorage.setItem(LS_USER, JSON.stringify(next));
    } catch { /**/ }
    setAdminUser(next);
    activityLog(`Profile updated: ${next.name}`);
  }, [adminUser]);

  const value = {
    adminUser,
    adminToken,
    isAdminAuthenticated: !!(adminToken && adminUser),
    adminLogin,
    adminLogout,
    updateAdmin,
    can: (section) => adminUser ? canAccess(adminUser.role, section) : false,
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}

/* ── Activity logger ────────────────────────────────────────── */
const ACTIVITY_KEY = "admin_activity_log";

export function activityLog(message, type = "info") {
  try {
    const log = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "[]");
    log.unshift({
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      message,
      type,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(log.slice(0, 300)));
  } catch { /**/ }
}

// Keep backward-compatible export name
export { activityLog as logActivity };

export default AdminContext;

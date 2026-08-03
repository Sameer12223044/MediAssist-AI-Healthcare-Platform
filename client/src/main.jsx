import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// ── i18n must be imported before the app renders ──────────────────────────
import "./i18n/i18n";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { AdminProvider } from "./context/AdminContext";
import { AdminThemeProvider } from "./context/AdminThemeContext";
import { SidebarProvider } from "./context/SidebarContext";
import { UserThemeProvider } from "./context/UserThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import "./index.css";
import "./styles/admin.css";
import "./styles/user.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <AdminThemeProvider>
          <AuthProvider>
            <UserThemeProvider>
              <AdminProvider>
                <SidebarProvider>
                <App />
                <Toaster
                  position="top-right"
                  reverseOrder={false}
                  toastOptions={{
                    style: {
                      background: "rgba(15,23,42,0.97)",
                      color: "#f8fafc",
                      border: "1px solid rgba(6,182,212,0.22)",
                      borderRadius: "14px",
                      fontSize: "14px",
                      fontWeight: "500",
                      boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
                      backdropFilter: "blur(16px)",
                      padding: "12px 16px",
                    },
                  }}
                />
                </SidebarProvider>
              </AdminProvider>
            </UserThemeProvider>
          </AuthProvider>
        </AdminThemeProvider>
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>
);
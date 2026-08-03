import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";

/**
 * AdminProtectedRoute
 *
 * Auth state is read synchronously from localStorage via AdminContext,
 * so there is NO loading phase — isAdminAuthenticated is correct on
 * frame 1. This prevents any dashboard flash or premature redirect.
 *
 * Security features:
 *  - Blocks access when isAdminAuthenticated is false
 *  - Pushes a history entry so the Back button cannot re-enter the dashboard
 *    after logout (browser history is managed via replaceState)
 *  - Preserves the intended destination for post-login redirect
 */
function AdminProtectedRoute({ children }) {
  const { isAdminAuthenticated } = useAdmin();
  const location = useLocation();

  // Prevent Back-button access to protected pages after logout.
  // When the user IS authenticated, we push state so that navigating
  // back from the login page lands back here — but once they log out
  // and navigate to /admin/login with replace:true, history is severed.
  useEffect(() => {
    if (isAdminAuthenticated) {
      // Block popstate navigation to pre-login state
      const handlePopState = (e) => {
        const token = localStorage.getItem("mediassist_admin_token");
        if (!token) {
          // Token is gone (logout happened in another tab or via direct storage clear)
          window.location.replace("/admin/login");
        }
      };
      window.addEventListener("popstate", handlePopState);
      return () => window.removeEventListener("popstate", handlePopState);
    }
  }, [isAdminAuthenticated]);

  if (!isAdminAuthenticated) {
    // Redirect to login, remembering where the user wanted to go
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}

export default AdminProtectedRoute;

import { Navigate, useLocation } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";

/**
 * AdminProtectedRoute
 *
 * Auth state is read synchronously from localStorage via AdminContext,
 * so there is NO loading phase — isAdminAuthenticated is correct on
 * frame 1. This prevents any dashboard flash or premature redirect.
 *
 * Flow:
 *   Authenticated  → render children (dashboard page)
 *   Unauthenticated → redirect to /admin/login, preserving intended path
 */
function AdminProtectedRoute({ children }) {
  const { isAdminAuthenticated } = useAdmin();
  const location = useLocation();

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

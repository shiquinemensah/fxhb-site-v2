// src/auth/ProtectedRoute.jsx
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import { getDefaultLandingPath, resolveUserRole } from "../utils/access";

export default function ProtectedRoute({ children, allowRoles }) {
  const { isAuthed, session } = useAuth();
  const location = useLocation();

  if (!isAuthed) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (Array.isArray(allowRoles) && allowRoles.length > 0) {
    const role = resolveUserRole(session);
    if (!allowRoles.includes(role)) {
      return <Navigate to={getDefaultLandingPath(session)} replace />;
    }
  }
  return children;
}

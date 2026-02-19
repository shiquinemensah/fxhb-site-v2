// src/auth/AuthProvider.jsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getSession, loginUser, logoutUser, registerUser } from "./auth";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getSession());

  // keep session fresh if another tab logs out
  useEffect(() => {
    function onStorage(e) {
      if (e.key === "fxhb_session_v1") setSession(getSession());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const api = useMemo(() => {
    return {
      session,
      isAuthed: Boolean(session),
      async login({ email, password, remember }) {
        const next = loginUser({ email, password, remember });
        setSession(next);
        return next;
      },
      async register({ email, password, name }) {
        const user = registerUser({ email, password, name });
        return user;
      },
      logout() {
        logoutUser();
        setSession(null);
      },
    };
  }, [session]);

  return <AuthCtx.Provider value={api}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const v = useContext(AuthCtx);
  if (!v) throw new Error("useAuth must be used inside <AuthProvider/>");
  return v;
}
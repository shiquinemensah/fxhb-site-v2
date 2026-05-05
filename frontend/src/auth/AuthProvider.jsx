/* eslint-disable react-refresh/only-export-components */
// src/auth/AuthProvider.jsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  deleteCurrentUserAccount,
  getSession,
  loginDemoUser,
  loginUser,
  refreshCurrentUserSession,
  logoutUser,
  registerUser,
  signOutAllUserSessions,
  submitCurrentUserKyc,
  updateCurrentUserPassword,
  updateCurrentUserProfile,
  updateCurrentUserSecurity,
  upgradeCurrentUserPlan,
} from "./auth";
import { resetConnections } from "../utils/integrationStore";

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

  useEffect(() => {
    if (!session) {
      resetConnections();
    }
  }, [session]);

  const api = useMemo(() => {
    return {
      session,
      isAuthed: Boolean(session),
      async login({ email, password, remember }) {
        const next = await loginUser({ email, password, remember });
        setSession(next);
        return next;
      },
      async loginDemo(accountType) {
        const next = await loginDemoUser(accountType, true);
        setSession(next);
        return next;
      },
      async register({ email, password, name, subscriptionTier, role }) {
        const user = await registerUser({ email, password, name, subscriptionTier, role });
        return user;
      },
      logout() {
        logoutUser();
        resetConnections();
        setSession(null);
      },
      async updateProfile(patch) {
        const next = await updateCurrentUserProfile(patch);
        setSession(next);
        return next;
      },
      async updatePassword(nextPassword) {
        await updateCurrentUserPassword(nextPassword);
      },
      async submitKyc(payload) {
        const next = await submitCurrentUserKyc(payload);
        setSession(next);
        return next;
      },
      async updateSecurity(patch) {
        const next = await updateCurrentUserSecurity(patch);
        setSession(next);
        return next;
      },
      async upgradePlan(nextTier) {
        const next = await upgradeCurrentUserPlan(nextTier);
        setSession(next);
        return next;
      },
      async refreshSession() {
        const next = await refreshCurrentUserSession();
        setSession(next);
        return next;
      },
      signOutAllSessions() {
        signOutAllUserSessions();
        resetConnections();
        setSession(null);
      },
      async deleteAccount() {
        await deleteCurrentUserAccount();
        resetConnections();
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

// App.js (full)
// ✅ Adds AuthProvider + ProtectedRoute + Dashboard route wiring
// ✅ Community + Education are PUBLIC
// ✅ News is PUBLIC (hub + post)
// ✅ Adds global PageLoader on route change
// ✅ Uses nested AuthedLayout + Outlet for signed-in routes
// ✅ Keeps your SplashScreen logic
// ✅ Redirects signed-in users away from /login + /register

import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

import SplashScreen from "./components/SplashScreen/SplashScreen";
import PageLoader from "./components/PageLoader/PageLoader";
import AppBackground from "./components/AppBackground/AppBackground";
import TelegramPortal from "./components/TelegramPortal/TelegramPortal";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import News from "./pages/News/News";
import NewsPost from "./pages/NewsPost/NewsPost";
import Portfolio from "./pages/Portfolio/Portfolio";
import Landing from "./pages/Landing/Landing";
import MarketDetail from "./pages/MarketDetail/MarketDetail";
import Signals from "./pages/Signals/Signals";
import DashboardNews from "./pages/DashboardNews/DashboardNews";
import DashboardEducation from "./pages/DashboardEducation/DashboardEducation";
import Settings from "./pages/Settings/Settings";
import Calendar from "./pages/Calendar/Calendar";
import PremiumServices from "./pages/PremiumServices/PremiumServices";
import FxhbDeposit from "./pages/FxhbDeposit/FxhbDeposit";
import OwnerAdmin from "./pages/OwnerAdmin/OwnerAdmin";
import Upgrade from "./pages/Upgrade/Upgrade";
import ApiDocs from "./pages/ApiDocs/ApiDocs";
import Community from "./pages/Community/Community";
import CommunityPost from "./pages/CommunityPost/CommunityPost";
import Education from "./pages/Education/Education";
import EducationPost from "./pages/EducationPost/EducationPost";
import Dashboard from "./pages/Dashboard/Dashboard";
import Trading from "./pages/Trading/Trading";

// ✅ auth wrappers
import { AuthProvider, useAuth } from "./auth/AuthProvider";
import ProtectedRoute from "./auth/ProtectedRoute";

// ✅ authed layout (DashboardNav + Outlet)
import AuthedLayout from "./layouts/AuthedLayout";
import { getDefaultLandingPath } from "./utils/access";

function Placeholder({ title }) {
  return (
    <div style={{ padding: 40 }}>
      <h1>{title}</h1>
      <p>Build this screen next.</p>
    </div>
  );
}

// ✅ If user is logged in, block auth pages
function PublicOnly({ children }) {
  const { isAuthed, session } = useAuth();
  if (isAuthed) return <Navigate to={getDefaultLandingPath(session)} replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

function AppShell() {
  const holdSplash = import.meta.env.DEV && import.meta.env.VITE_HOLD_SPLASH === "true";
  const [showSplash, setShowSplash] = useState(
    () => holdSplash || sessionStorage.getItem("fxhb_splash_seen") !== "1"
  );
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);
  const [routeLoading, setRouteLoading] = useState(false);

  const handleSplashDone = () => {
    if (holdSplash) return;
    sessionStorage.setItem("fxhb_splash_seen", "1");
    setShowSplash(false);
  };

  useEffect(() => {
    if (showSplash) {
      prevPathRef.current = location.pathname;
      return undefined;
    }

    if (prevPathRef.current === location.pathname) return undefined;

    prevPathRef.current = location.pathname;
    let frame1 = 0;
    let frame2 = 0;
    let hideTimer = 0;

    frame1 = window.requestAnimationFrame(() => {
      setRouteLoading(true);
      frame2 = window.requestAnimationFrame(() => {
        hideTimer = window.setTimeout(() => {
          setRouteLoading(false);
        }, 520);
      });
    });

    return () => {
      window.cancelAnimationFrame(frame1);
      window.cancelAnimationFrame(frame2);
      window.clearTimeout(hideTimer);
    };
  }, [location.pathname, showSplash]);

  return (
    <>
      <AppBackground />
      <TelegramPortal />
      {/* ✅ one global loader */}
      <PageLoader show={routeLoading} label="Loading workspace..." />

      <Routes>
          {/* ================= PUBLIC ================= */}
          <Route path="/" element={<Landing />} />

          <Route
            path="/login"
            element={
              <PublicOnly>
                <Login />
              </PublicOnly>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnly>
                <Register />
              </PublicOnly>
            }
          />

          <Route path="/community" element={<Community />} />
          <Route path="/community/:slug" element={<CommunityPost />} />

          <Route path="/education" element={<Education />} />
          <Route path="/education/:slug" element={<EducationPost />} />

          {/* ✅ News hub + news article pages */}
          <Route path="/news" element={<News />} />
          <Route path="/news/:slug" element={<NewsPost />} />

          <Route path="/markets/:symbol" element={<MarketDetail />} />

          <Route path="/marketplace/buy" element={<Navigate to="/fxhb-wallet/deposit" replace />} />
          <Route path="/marketplace/sell" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/marketplace/exchange"
            element={<Navigate to="/dashboard" replace />}
          />

          {/* ================= PROTECTED (NESTED) ================= */}
          <Route
            element={
              <ProtectedRoute>
                <AuthedLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowRoles={["customer"]}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trading"
              element={
                <ProtectedRoute allowRoles={["customer"]}>
                  <Trading />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portfolio"
              element={
                <ProtectedRoute allowRoles={["customer"]}>
                  <Portfolio />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/news"
              element={
                <ProtectedRoute allowRoles={["customer"]}>
                  <DashboardNews />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/education"
              element={
                <ProtectedRoute allowRoles={["customer"]}>
                  <DashboardEducation />
                </ProtectedRoute>
              }
            />
            <Route
              path="/signals"
              element={
                <ProtectedRoute allowRoles={["customer"]}>
                  <Signals />
                </ProtectedRoute>
              }
            />
            <Route
              path="/calendar"
              element={
                <ProtectedRoute allowRoles={["customer"]}>
                  <Calendar />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute allowRoles={["customer", "owner"]}>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fxhb-wallet/deposit"
              element={
                <ProtectedRoute allowRoles={["customer"]}>
                  <FxhbDeposit />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wallet-services"
              element={
                <ProtectedRoute allowRoles={["customer"]}>
                  <PremiumServices />
                </ProtectedRoute>
              }
            />
            <Route
              path="/upgrade"
              element={
                <ProtectedRoute allowRoles={["customer"]}>
                  <Upgrade />
                </ProtectedRoute>
              }
            />
            <Route
              path="/api-docs"
              element={
                <ProtectedRoute allowRoles={["customer", "owner"]}>
                  <ApiDocs />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/dashboard"
              element={
                <ProtectedRoute allowRoles={["owner"]}>
                  <OwnerAdmin />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/dashboard/:section"
              element={
                <ProtectedRoute allowRoles={["owner"]}>
                  <OwnerAdmin />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* default */}
          <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {showSplash && (
        <SplashScreen
          minDuration={1100}
          onDone={handleSplashDone}
          label="Initializing FXHB"
          debugHold={holdSplash}
        />
      )}
    </>
  );
}

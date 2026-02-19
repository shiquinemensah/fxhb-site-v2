// App.js (full)
// ✅ Adds AuthProvider + ProtectedRoute + Dashboard route wiring
// ✅ Community + Education are PUBLIC
// ✅ News is PUBLIC (hub + post)
// ✅ Adds global PageLoader on route change
// ✅ Uses nested AuthedLayout + Outlet for signed-in routes
// ✅ Keeps your SplashScreen logic
// ✅ Redirects signed-in users away from /login + /register

import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

import News from "./pages/News/News";
import NewsPost from "./pages/NewsPost/NewsPost";

import Portfolio from "./pages/Portfolio/Portfolio";
import Landing from "./pages/Landing/Landing";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import MarketDetail from "./pages/MarketDetail/MarketDetail";
import Signals from "./pages/Signals/Signals";
import Settings from "./pages/Settings/Settings";
import Calendar from "./pages/Calendar/Calendar";

import Community from "./pages/Community/Community";
import CommunityPost from "./pages/CommunityPost/CommunityPost";
import Education from "./pages/Education/Education";
import EducationPost from "./pages/EducationPost/EducationPost";

import SplashScreen from "./components/SplashScreen/SplashScreen";
import PageLoader from "./components/PageLoader/PageLoader";

// ✅ auth wrappers
import { AuthProvider, useAuth } from "./auth/AuthProvider";
import ProtectedRoute from "./auth/ProtectedRoute";

// ✅ signed-in pages
import Dashboard from "./pages/Dashboard/Dashboard";
import Trading from "./pages/Trading/Trading";

// ✅ authed layout (DashboardNav + Outlet)
import AuthedLayout from "./layouts/AuthedLayout";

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
  const { isAuthed } = useAuth();
  if (isAuthed) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  // ✅ route transition loader
  const location = useLocation();
  const [routeLoading, setRouteLoading] = useState(false);

  // splash: only show once per tab session
  useEffect(() => {
    const seen = sessionStorage.getItem("fxhb_splash_seen");
    if (seen === "1") setShowSplash(false);
  }, []);

  const handleSplashDone = () => {
    sessionStorage.setItem("fxhb_splash_seen", "1");
    setShowSplash(false);
  };

  // ✅ show loader on route change (with small minimum time)
  useEffect(() => {
    if (showSplash) return;

    setRouteLoading(true);
    const t = setTimeout(() => setRouteLoading(false), 500);
    return () => clearTimeout(t);
  }, [location.pathname, showSplash]);

  return (
    <AuthProvider>
      <>
        {/* ✅ one global loader */}
        <PageLoader show={routeLoading} label="Loading..." />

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

          <Route path="/marketplace/buy" element={<Placeholder title="Buy" />} />
          <Route path="/marketplace/sell" element={<Placeholder title="Sell" />} />
          <Route
            path="/marketplace/exchange"
            element={<Placeholder title="Exchange" />}
          />

          {/* ================= PROTECTED (NESTED) ================= */}
          <Route
            element={
              <ProtectedRoute>
                <AuthedLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/trading" element={<Trading />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/signals" element={<Signals />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* default */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {showSplash && (
          <SplashScreen
            minDuration={1100}
            onDone={handleSplashDone}
            label="Initializing FXHB"
            debugHold={false}
          />
        )}
      </>
    </AuthProvider>
  );
}
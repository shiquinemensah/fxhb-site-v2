import { Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import MarketDetail from "./pages/MarketDetail/MarketDetail";
// adjust path to wherever you saved it

import Landing from "./pages/Landing/Landing";
import Login from "./pages/Login/Login";
import NewsPage from "./pages/NewsPage/NewsPage";
import Register from "./pages/Register/Register";

import SplashScreen from "./components/SplashScreen/SplashScreen";

function Placeholder({ title }) {
  return (
    <div style={{ padding: 40 }}>
      <h1>{title}</h1>
      <p>Build this screen next.</p>
    </div>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  // Optional: prevent splash from showing again on soft navigations
  // (Only show once per tab session)
  useEffect(() => {
    const seen = sessionStorage.getItem("fxhb_splash_seen");
    if (seen === "1") setShowSplash(false);
  }, []);

  const handleSplashDone = () => {
    sessionStorage.setItem("fxhb_splash_seen", "1");
    setShowSplash(false);
  };

  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/news" element={<NewsPage />} />

        <Route path="/markets/:symbol" element={<MarketDetail />} />

        <Route path="/marketplace/buy" element={<Placeholder title="Buy" />} />
        <Route
          path="/marketplace/sell"
          element={<Placeholder title="Sell" />}
        />
        <Route
          path="/marketplace/exchange"
          element={<Placeholder title="Exchange" />}
        />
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
  );
}

import { useEffect, useMemo, useState } from "react";
import { fetchCryptoRows, fetchForexRows, mockRowsForTab, buildSeries } from "../services/marketProviders";

function pad2(n){ return String(n).padStart(2, "0"); }
function nowClock(){
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

export function useMarketSummary(tab) {
  const [rows, setRows] = useState([]);
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liveTime, setLiveTime] = useState(nowClock());
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    const t = setInterval(() => setLiveTime(nowClock()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let alive = true;
    let timer = null;

    async function load() {
      setLoading(true);
      try {
        let data = [];

        if (tab === "Crypto") data = await fetchCryptoRows();
        else if (tab === "Forex") data = await fetchForexRows();
        else data = await mockRowsForTab(tab); // plug a real provider later

        if (!alive) return;

        setRows(data);
        setSeries(buildSeries(data[0]?.price ?? 1));
        setLastUpdated(nowClock());
      } catch (e) {
        if (!alive) return;
        // fallback to mock if provider fails
        const data = await mockRowsForTab(tab);
        setRows(data);
        setSeries(buildSeries(data[0]?.price ?? 1));
        setLastUpdated(nowClock());
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();
    timer = setInterval(load, 12000); // polling “live-ish”

    return () => {
      alive = false;
      if (timer) clearInterval(timer);
    };
  }, [tab]);

  return useMemo(() => ({ rows, series, liveTime, loading, lastUpdated }), [rows, series, liveTime, loading, lastUpdated]);
}

import { useEffect, useMemo, useState } from "react";

function pad2(n) {
  return String(n).padStart(2, "0");
}

function nowTime() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

// quick “time ago” helper for mock timestamps (minutes ago)
function agoLabel(minsAgo) {
  if (minsAgo < 60) return `${minsAgo} min ago`;
  const h = Math.floor(minsAgo / 60);
  return `${h} hours ago`;
}

export function useNewsMock(category = "Crypto") {
  const [loading, setLoading] = useState(true);
  const [liveTime, setLiveTime] = useState("--:--:--");
  const [items, setItems] = useState([]);

  const seedByCategory = useMemo(() => {
    const base = [
      {
        id: "dj-1",
        source: "Dow Jones Newswires",
        publisher: "Dow Jones Newswires",
        timeAgo: 9 * 60,
        title: "Sign in to read exclusive news",
        locked: true,
        iconText: "₿",
        kind: "locked",
        href: "#",
      },
      {
        id: "sw-1",
        source: "Stocktwits",
        publisher: "Stocktwits",
        timeAgo: 9 * 60,
        title: "Sign in to read exclusive news",
        locked: true,
        iconText: "💬",
        kind: "locked",
        href: "#",
      },
      {
        id: "ct-1",
        source: "Cointelegraph",
        publisher: "Cointelegraph",
        timeAgo: 9 * 60,
        title: "BitMine nears $7B in unrealized losses as Ether downturn pressures treasury firms",
        locked: false,
        iconText: "◆",
        kind: "story",
        href: "#",
      },
      {
        id: "cn-1",
        source: "CryptoNews",
        publisher: "CryptoNews",
        timeAgo: 9 * 60,
        title: "Polymarket bettors see over 70% chance Bitcoin falls below $65K — are they right?",
        locked: false,
        iconText: "₿",
        kind: "story",
        href: "#",
      },
      {
        id: "blk-1",
        source: "The Block",
        publisher: "The Block",
        timeAgo: 9 * 60,
        title: "Zama launches token, debuts privacy metric after more than $121 million shielded on Ethereum",
        locked: false,
        iconText: "B",
        kind: "story",
        href: "#",
      },
      {
        id: "blk-2",
        source: "The Block",
        publisher: "The Block",
        timeAgo: 9 * 60,
        title: "BitRiver parent enters bankruptcy monitoring as CEO placed under house arrest: report",
        locked: false,
        iconText: "B",
        kind: "story",
        href: "#",
      },
      {
        id: "cd-1",
        source: "Coindar",
        publisher: "Coindar",
        timeAgo: 9 * 60,
        title: "Yield Guild Games to host community call on February 5th",
        locked: false,
        iconText: "🗓️",
        kind: "story",
        href: "#",
      },
      {
        id: "cd-2",
        source: "Coindar",
        publisher: "Coindar",
        timeAgo: 9 * 60,
        title: "Venus to roll out new DeFi update on BNB Chain on February 4",
        locked: false,
        iconText: "🟦",
        kind: "story",
        href: "#",
      },
      {
        id: "cp-1",
        source: "Coinpedia",
        publisher: "Coinpedia",
        timeAgo: 10 * 60,
        title: "Raoul Pal explains why the crypto market isn’t broken despite recent downturn",
        locked: false,
        iconText: "₿",
        kind: "story",
        href: "#",
      },
    ];

    const forex = base.map((x, i) => ({
      ...x,
      id: `fx-${x.id}`,
      title:
        i % 3 === 0
          ? "Dollar holds range as traders await macro catalyst"
          : i % 3 === 1
          ? "EUR/USD volatility compresses into key level"
          : "GBP/USD rallies then fades into resistance zone",
      iconText: i % 2 === 0 ? "FX" : "£",
      publisher: i % 2 === 0 ? "MarketWire" : "FXDaily",
    }));

    const stocks = base.map((x, i) => ({
      ...x,
      id: `st-${x.id}`,
      title:
        i % 3 === 0
          ? "Mega-cap tech leads as indices rebound"
          : i % 3 === 1
          ? "Earnings watch: implied moves spike"
          : "Chip stocks rally on renewed demand signals",
      iconText: i % 2 === 0 ? "S" : "📈",
      publisher: i % 2 === 0 ? "MarketWatch" : "EquityDesk",
    }));

    return { Crypto: base, Forex: forex, Stocks: stocks };
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);

    function tick() {
      if (!alive) return;
      setLiveTime(nowTime());

      // simulate fresh feed: shuffle + tweak timestamps slightly
      const src = seedByCategory[category] || seedByCategory.Crypto;
      const shuffled = [...src].sort(() => Math.random() - 0.5).slice(0, 9);

      const withTimes = shuffled.map((x) => {
        const drift = Math.floor(Math.random() * 12); // mins drift
        const minsAgo = Math.max(2, Math.floor((x.timeAgo / 60) + drift));
        return {
          ...x,
          timeLabel: agoLabel(minsAgo),
        };
      });

      setItems(withTimes);
      setLoading(false);
    }

    tick();
    const t = setInterval(tick, 7000);

    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [category, seedByCategory]);

  return { items, liveTime, loading };
}

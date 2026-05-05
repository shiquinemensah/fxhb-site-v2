const SIGNALS_KEY = "fxhb_owner_signals_v1";
const CONTENT_KEY = "fxhb_owner_content_v1";
const CONTENT_EVENT = "fxhb_owner_content_changed";

const CONTENT_SECTIONS = [
  "news",
  "videos",
  "blogs",
  "courses",
  "newsletters",
  "images",
  "files",
];

const DEFAULT_SIGNALS = [
  {
    id: "sig-btc",
    symbol: "BTC/USDT",
    market: "Crypto",
    side: "BUY",
    confidence: 85,
    entry: 42350,
    stop: 41000,
    tps: [44500, 45200],
    strength: "High",
    timeframe: "4H",
    riskLevel: "Medium",
    access: "premium",
    publishedAt: "08:30",
    ownerNote: "Momentum continuation after range compression.",
    reason:
      "Breakout continuation after consolidation; momentum supports trend. Watch retest of breakout zone.",
    published: true,
    createdAt: "2026-03-28T08:30:00.000Z",
  },
  {
    id: "sig-eth",
    symbol: "ETH/USDT",
    market: "Crypto",
    side: "LONG",
    confidence: 78,
    entry: 2580,
    stop: 2460,
    tps: [2625, 2750],
    strength: "Medium",
    timeframe: "1H",
    riskLevel: "Low",
    access: "free",
    publishedAt: "10:15",
    ownerNote: "Free daily setup with reclaim confirmation.",
    reason:
      "Pullback into demand zone with confluence. Wait for bullish reclaim on lower timeframes.",
    published: true,
    createdAt: "2026-03-28T10:15:00.000Z",
  },
  {
    id: "sig-eurusd",
    symbol: "EUR/USD",
    market: "Forex",
    side: "SHORT",
    confidence: 72,
    entry: 1.184,
    stop: 1.192,
    tps: [1.178, 1.171],
    strength: "Medium",
    timeframe: "4H",
    riskLevel: "Medium",
    access: "premium",
    publishedAt: "12:40",
    ownerNote: "Owner update: rejection from resistance remains valid.",
    reason:
      "Rejection at resistance + momentum shift. Prefer entry on retest of supply.",
    published: true,
    createdAt: "2026-03-28T12:40:00.000Z",
  },
  {
    id: "sig-sol",
    symbol: "SOL/USDT",
    market: "Crypto",
    side: "BUY",
    confidence: 81,
    entry: 138.4,
    stop: 132.1,
    tps: [145.5, 149.8],
    strength: "High",
    timeframe: "1H",
    riskLevel: "Medium",
    access: "free",
    publishedAt: "15:05",
    ownerNote: "Daily free signal posted after support defense.",
    reason:
      "Support reaction with improving volume profile. Prefer continuation on sustained strength.",
    published: true,
    createdAt: "2026-03-28T15:05:00.000Z",
  },
];

const DEFAULT_CONTENT = {
  news: [
    {
      id: "news-1",
      title: "Owner watchlist: BTC reclaim zone stays in focus",
      summary: "Priority levels for the London and New York sessions.",
      body:
        "Bitcoin remains on the owner watchlist while price holds above the intraday reclaim. Look for continuation only if volume confirms. Failure to hold the reclaim opens a sweep back into range.",
      category: "Crypto",
      access: "premium",
      recommended: true,
      published: true,
      imageUrl: "",
      videoUrl: "",
      fileUrl: "",
      createdAt: "2026-03-28T07:30:00.000Z",
    },
    {
      id: "news-2",
      title: "Morning market brief",
      summary: "A short owner note covering crypto, forex, and stocks.",
      body:
        "The morning brief highlights risk events on the calendar, trend strength in the majors, and where liquidity is likely to sit before the US session opens.",
      category: "Markets",
      access: "free",
      recommended: false,
      published: true,
      imageUrl: "",
      videoUrl: "",
      fileUrl: "",
      createdAt: "2026-03-28T06:45:00.000Z",
    },
  ],
  videos: [
    {
      id: "videos-1",
      title: "Premium market prep video",
      summary: "Owner breakdown of key levels and sentiment ahead of the session.",
      body: "Video briefing for premium members with market context and levels to track.",
      category: "Crypto",
      access: "premium",
      recommended: true,
      published: true,
      imageUrl: "",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      fileUrl: "",
      createdAt: "2026-03-28T07:50:00.000Z",
    },
  ],
  newsletters: [
    {
      id: "nl-1",
      title: "Weekly market wrap",
      summary: "Highlights from the week's best setups and risk events.",
      body: "Email-ready summary for subscribers.",
      category: "Markets",
      access: "free",
      recommended: false,
      published: true,
      imageUrl: "",
      videoUrl: "",
      fileUrl: "",
      createdAt: "2026-03-25T10:00:00.000Z",
    },
    {
      id: "nl-2",
      title: "Premium signal alert",
      summary: "Member-only delivery for premium alerts.",
      body: "Draft premium alert.",
      category: "Signals",
      access: "premium",
      recommended: false,
      published: false,
      imageUrl: "",
      videoUrl: "",
      fileUrl: "",
      createdAt: "2026-03-25T11:00:00.000Z",
    },
  ],
  blogs: [
    {
      id: "blog-1",
      title: "CPI week breakdown",
      summary: "Macro positioning guide ahead of CPI.",
      body: "Long-form owner article with market context, risk triggers, and session plans.",
      category: "Forex",
      access: "premium",
      recommended: true,
      published: true,
      imageUrl: "",
      videoUrl: "",
      fileUrl: "",
      createdAt: "2026-03-24T14:00:00.000Z",
    },
    {
      id: "blog-2",
      title: "Risk management guide",
      summary: "Core process notes for keeping drawdown controlled.",
      body: "Educational blog draft.",
      category: "Education",
      access: "free",
      recommended: false,
      published: false,
      imageUrl: "",
      videoUrl: "",
      fileUrl: "",
      createdAt: "2026-03-22T09:00:00.000Z",
    },
  ],
  images: [
    {
      id: "img-1",
      title: "Signal thumbnails",
      summary: "Published asset pack.",
      body: "",
      category: "Media",
      access: "free",
      recommended: false,
      published: true,
      imageUrl: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&q=80",
      videoUrl: "",
      fileUrl: "",
      createdAt: "2026-03-20T12:00:00.000Z",
    },
    {
      id: "img-2",
      title: "Course covers",
      summary: "Cover art for the academy section.",
      body: "",
      category: "Media",
      access: "free",
      recommended: false,
      published: true,
      imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80",
      videoUrl: "",
      fileUrl: "",
      createdAt: "2026-03-21T12:00:00.000Z",
    },
  ],
  courses: [
    {
      id: "course-1",
      title: "Trading psychology 101",
      summary: "Foundational course for process, journaling, and consistency.",
      body: "Short curriculum outline and delivery notes.",
      category: "Education",
      access: "free",
      recommended: false,
      published: true,
      imageUrl: "",
      videoUrl: "",
      fileUrl: "fxhb-psychology-worksheet.pdf",
      createdAt: "2026-03-18T13:00:00.000Z",
    },
    {
      id: "course-2",
      title: "Premium crypto masterclass",
      summary: "Deep dive into market structure and execution.",
      body: "Premium-only curriculum.",
      category: "Crypto",
      access: "premium",
      recommended: true,
      published: false,
      imageUrl: "",
      videoUrl: "",
      fileUrl: "premium-masterclass-outline.pdf",
      createdAt: "2026-03-19T16:00:00.000Z",
    },
  ],
  files: [
    {
      id: "file-1",
      title: "FXHB brand kit",
      summary: "Logos, overlays, and member-facing brand assets.",
      body: "Shared media library item for editors.",
      category: "Brand",
      access: "free",
      recommended: false,
      published: true,
      imageUrl: "",
      videoUrl: "",
      fileUrl: "fxhb-brand-kit.zip",
      fileName: "fxhb-brand-kit.zip",
      fileType: "ZIP",
      fileSize: "18 MB",
      createdAt: "2026-03-20T15:00:00.000Z",
    },
    {
      id: "file-2",
      title: "Premium outlook deck",
      summary: "Presentation deck used for premium desk briefings.",
      body: "Latest premium market outlook materials.",
      category: "Deck",
      access: "premium",
      recommended: true,
      published: true,
      imageUrl: "",
      videoUrl: "",
      fileUrl: "premium-outlook-april.pdf",
      fileName: "premium-outlook-april.pdf",
      fileType: "PDF",
      fileSize: "7 MB",
      createdAt: "2026-03-23T09:45:00.000Z",
    },
  ],
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(CONTENT_EVENT));
}

function sortByCreatedAt(items) {
  return [...items].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}

function sortSignals(signals) {
  return sortByCreatedAt(signals);
}

function normalizeContentItem(section, item = {}) {
  return {
    id: item.id || `${section}-${Math.random().toString(16).slice(2, 8)}`,
    title: item.title || "",
    summary: item.summary || "",
    body: item.body || "",
    category: item.category || (section === "videos" ? "Video" : "Markets"),
    access: item.access === "premium" ? "premium" : "free",
    recommended: Boolean(item.recommended),
    published: item.published !== false,
    imageUrl: item.imageUrl || "",
    videoUrl: item.videoUrl || "",
    fileUrl: item.fileUrl || "",
    fileName: item.fileName || "",
    fileType: item.fileType || "",
    fileSize: item.fileSize || "",
    createdAt: item.createdAt || new Date().toISOString(),
  };
}

function normalizeContentStore(store = {}) {
  const normalized = {};

  CONTENT_SECTIONS.forEach((section) => {
    normalized[section] = sortByCreatedAt(
      (store[section] || DEFAULT_CONTENT[section] || []).map((item) =>
        normalizeContentItem(section, item)
      )
    );
  });

  return normalized;
}

export function getOwnerSignals() {
  const signals = readJson(SIGNALS_KEY, DEFAULT_SIGNALS);
  return sortSignals(signals);
}

export function saveOwnerSignal(signal) {
  const signals = getOwnerSignals();
  const next = signal.id
    ? signals.map((item) => (item.id === signal.id ? { ...item, ...signal } : item))
    : [
        {
          ...signal,
          id: `sig-${Math.random().toString(16).slice(2, 8)}`,
          createdAt: new Date().toISOString(),
          published: true,
        },
        ...signals,
      ];

  writeJson(SIGNALS_KEY, sortSignals(next));
  return next[0];
}

export function updateSignalPublishState(id, published) {
  const next = getOwnerSignals().map((item) =>
    item.id === id ? { ...item, published } : item
  );
  writeJson(SIGNALS_KEY, next);
}

export function getOwnerContent() {
  const normalized = normalizeContentStore(readJson(CONTENT_KEY, DEFAULT_CONTENT));
  return normalized;
}

export function getPublishedOwnerContent(section) {
  return (getOwnerContent()[section] || []).filter((item) => item.published !== false);
}

export function addOwnerContentItem(section, payload) {
  const current = getOwnerContent();
  const item =
    typeof payload === "string"
      ? normalizeContentItem(section, { title: payload, published: false })
      : normalizeContentItem(section, { ...payload, published: payload?.published ?? false });

  const next = {
    ...current,
    [section]: sortByCreatedAt([item, ...(current[section] || [])]),
  };
  writeJson(CONTENT_KEY, next);
  return item;
}

export function updateOwnerContentItem(section, id, payload) {
  const current = getOwnerContent();
  const next = {
    ...current,
    [section]: sortByCreatedAt(
      (current[section] || []).map((item) =>
        item.id === id
          ? normalizeContentItem(section, {
              ...item,
              ...(typeof payload === "string" ? { title: payload } : payload),
            })
          : item
      )
    ),
  };
  writeJson(CONTENT_KEY, next);
}

export function toggleOwnerContentPublish(section, id) {
  const current = getOwnerContent();
  const next = {
    ...current,
    [section]: sortByCreatedAt(
      (current[section] || []).map((item) =>
        item.id === id ? { ...item, published: !item.published } : item
      )
    ),
  };
  writeJson(CONTENT_KEY, next);
}

export function deleteOwnerContentItem(section, id) {
  const current = getOwnerContent();
  const next = {
    ...current,
    [section]: sortByCreatedAt((current[section] || []).filter((item) => item.id !== id)),
  };
  writeJson(CONTENT_KEY, next);
}

export function deleteOwnerSignal(id) {
  const next = getOwnerSignals().filter((item) => item.id !== id);
  writeJson(SIGNALS_KEY, next);
}

export function getOwnerFileLibrary() {
  const content = getOwnerContent();
  const files = [];

  Object.entries(content).forEach(([section, items]) => {
    (items || []).forEach((item) => {
      if (item.fileUrl || item.imageUrl || item.videoUrl) {
        files.push({
          id: `${section}:${item.id}`,
          section,
          title: item.title,
          category: item.category || section,
          access: item.access,
          published: item.published,
          recommended: Boolean(item.recommended),
          fileUrl: item.fileUrl || "",
          imageUrl: item.imageUrl || "",
          videoUrl: item.videoUrl || "",
          fileName: item.fileName || "",
          fileType: item.fileType || (item.videoUrl ? "VIDEO" : item.imageUrl ? "IMAGE" : "FILE"),
          fileSize: item.fileSize || "",
          createdAt: item.createdAt,
        });
      }
    });
  });

  return sortByCreatedAt(files);
}

export function subscribeOwnerContent(callback) {
  const onStorage = (event) => {
    if (!event.key || event.key === SIGNALS_KEY || event.key === CONTENT_KEY) callback();
  };
  const onCustom = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(CONTENT_EVENT, onCustom);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CONTENT_EVENT, onCustom);
  };
}

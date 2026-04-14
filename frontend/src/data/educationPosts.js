export const EDUCATION_POSTS = [
  {
    id: "e1",
    slug: "risk-management-basics",
    title: "Risk Management Basics (the rules that keep you alive)",
    author: "SXHB Academy",
    date: "2026-02-14",
    category: "Risk",
    level: "Beginner", // Beginner | Intermediate | Advanced
    duration: "7 min read",
    coverStyle: "purple",
    excerpt:
      "Position sizing, stop placement, and daily loss limits — the non-negotiables behind consistent trading.",
    tags: ["Risk", "Position sizing", "Stops"],
    sections: [
      {
        heading: "1) The #1 objective: stay in the game",
        body: [
          "Trading is a probability business. Your edge only works if you survive variance.",
          "Risk management converts “I think” into controlled exposure.",
        ],
      },
      {
        heading: "2) Fixed risk per trade",
        body: [
          "Start with 0.5%–1.0% risk per trade (beginners).",
          "Risk = (Entry − Stop) × Position Size. If the stop is wider, size must be smaller.",
        ],
      },
      {
        heading: "3) Daily loss limit",
        body: [
          "Set a max daily drawdown (e.g. 2R). If hit, stop trading for the day.",
          "This protects you from revenge trades and fatigue.",
        ],
      },
    ],
  },
  {
    id: "e2",
    slug: "support-and-resistance-like-a-pro",
    title: "Support & Resistance like a Pro (without guessing)",
    author: "SXHB Academy",
    date: "2026-02-13",
    category: "Technical Analysis",
    level: "Beginner",
    duration: "10 min read",
    coverStyle: "dark",
    excerpt:
      "How to mark levels that matter: liquidity, closes, and reaction zones — not random lines.",
    tags: ["S/R", "Levels", "Liquidity"],
    sections: [
      {
        heading: "1) What a level actually is",
        body: [
          "A level is a zone where orderflow changed state (buyers→sellers or vice versa).",
          "Prior closes and swing points are a clue — but confirmation is reaction + volume.",
        ],
      },
      {
        heading: "2) Zones > lines",
        body: [
          "Price is noisy. Use zones to represent areas of interest.",
          "The tighter the timeframe, the wider your zone should be (relative to volatility).",
        ],
      },
      {
        heading: "3) The 3 best level types",
        body: [
          "HTF swing highs/lows",
          "Break & retest points",
          "Supply/demand origin candles (impulse base)",
        ],
      },
    ],
  },
  {
    id: "e3",
    slug: "entries-exits-and-trade-plans",
    title: "Entries, Exits, and Trade Plans (a simple template)",
    author: "SXHB Academy",
    date: "2026-02-12",
    category: "Strategy",
    level: "Intermediate",
    duration: "12 min read",
    coverStyle: "green",
    excerpt:
      "A plug-and-play plan: setup → trigger → invalidation → targets → management rules.",
    tags: ["Trade plan", "R-multiples", "Execution"],
    sections: [
      {
        heading: "1) Setup vs trigger",
        body: [
          "Setup = conditions that must exist (trend, level, context).",
          "Trigger = the event that gets you in (break, reclaim, rejection candle).",
        ],
      },
      {
        heading: "2) Invalidation is mandatory",
        body: [
          "If you can’t define the level that proves you wrong, you don’t have a trade.",
          "Stops aren’t optional — they’re the cost of doing business.",
        ],
      },
      {
        heading: "3) Targets and management",
        body: [
          "Define TP1 and TP2 using structure and liquidity.",
          "Move stop only based on rules (not emotions).",
        ],
      },
    ],
  },
  {
    id: "e4",
    slug: "psychology-how-to-stop-overtrading",
    title: "Trading Psychology: How to Stop Overtrading",
    author: "SXHB Academy",
    date: "2026-02-11",
    category: "Psychology",
    level: "Intermediate",
    duration: "9 min read",
    coverStyle: "light",
    excerpt:
      "Simple systems to kill overtrading: checklists, session limits, and post-trade reviews.",
    tags: ["Psychology", "Habits", "Discipline"],
    sections: [
      {
        heading: "1) Overtrading is usually uncertainty",
        body: [
          "If your strategy is vague, you’ll click more to feel in control.",
          "Fix the plan first, then enforce the process.",
        ],
      },
      {
        heading: "2) Add friction",
        body: [
          "Use a pre-trade checklist (setup, trigger, risk, news).",
          "Limit trades per session (e.g. 3).",
        ],
      },
      {
        heading: "3) Review loop",
        body: [
          "Track mistakes (not just outcomes).",
          "Your goal is fewer unforced errors, not perfection.",
        ],
      },
    ],
  },
];

export const EDUCATION_CATEGORIES = [
  "All topics",
  "Risk",
  "Technical Analysis",
  "Strategy",
  "Psychology",
];

export const EDUCATION_LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"];
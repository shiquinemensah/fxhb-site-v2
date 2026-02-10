import { useEffect, useMemo, useState } from "react";

function pad2(n) {
  return String(n).padStart(2, "0");
}
function liveTime() {
  const d = new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

const ALL = [
  // Trading psychology
  {
    id: "psy-101",
    category: "Trading psychology",
    title: "Trade Psychology 101",
    desc:
      "This course is for beginners who newly want to get into trading. Learn mindset, discipline and emotional control to trade consistently.",
    image: "/edu/psych-1.jpg", // optional (put in /public/edu/)
    level: "Beginner",
    duration: "35 mins",
  },
  {
    id: "psy-201",
    category: "Trading psychology",
    title: "Discipline & Consistency",
    desc:
      "Build routines, reduce impulse decisions, and develop a repeatable trading process.",
    image: "/edu/psych-2.jpg",
    level: "Intermediate",
    duration: "42 mins",
  },

  // Trading tools
  {
    id: "tools-101",
    category: "Trading tools",
    title: "Charts & Indicators",
    desc:
      "Understand key indicators, chart patterns, and how to avoid signal overload.",
    image: "/edu/tools-1.jpg",
    level: "Beginner",
    duration: "28 mins",
  },
  {
    id: "tools-201",
    category: "Trading tools",
    title: "Risk Tools & Position Sizing",
    desc:
      "Use calculators and sizing frameworks to stay consistent across market conditions.",
    image: "/edu/tools-2.jpg",
    level: "Intermediate",
    duration: "30 mins",
  },

  // Trading plan
  {
    id: "plan-101",
    category: "Trading plan",
    title: "Build Your Trading Plan",
    desc:
      "Create a plan you can follow: entries, exits, invalidation, and review.",
    image: "/edu/plan-1.jpg",
    level: "Beginner",
    duration: "40 mins",
  },

  // Risk management
  {
    id: "risk-101",
    category: "Risk Management",
    title: "Risk Management Basics",
    desc:
      "Learn risk-per-trade, R:R, and how to avoid blowing accounts on volatility spikes.",
    image: "/edu/risk-1.jpg",
    level: "Beginner",
    duration: "33 mins",
  },
];

export function useEducationMock(tab) {
  const [loading, setLoading] = useState(true);
  const [time, setTime] = useState(liveTime());

  useEffect(() => {
    const t = setInterval(() => setTime(liveTime()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, [tab]);

  const courses = useMemo(() => {
    if (tab === "All courses") return ALL;
    return ALL.filter((c) => c.category === tab);
  }, [tab]);

  return { courses, loading, liveTime: time };
}

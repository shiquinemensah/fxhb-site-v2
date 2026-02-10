import { useEffect, useMemo, useState } from "react";

function pad2(n) {
    return String(n).padStart(2, "0");
}

function fmtTime(d) {
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function fmtLiveTime(d) {
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
}

function addMinutes(d, mins) {
    const x = new Date(d);
    x.setMinutes(x.getMinutes() + mins);
    return x;
}

function rand(a, b) {
    return a + Math.random() * (b - a);
}

function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function jitterPercent(p, mag = 0.12) {
    // small jitter
    return Number((p + (Math.random() - 0.5) * mag).toFixed(1));
}

export function useEconomicCalendarMock() {
    const [now, setNow] = useState(() => new Date());
    const [loading, setLoading] = useState(true);

    // tick time
    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(t);
    }, []);

    // simulate loading
    useEffect(() => {
        const t = setTimeout(() => setLoading(false), 600);
        return () => clearTimeout(t);
    }, []);

    const events = useMemo(() => {
        const base = startOfDay(now);
        const tomorrow = addMinutes(base, 24 * 60);

        const templates = [
            {
                title: "Inflation Rate MoM",
                country: "KR",
                icon: "🇰🇷",
                importance: "high",
                actual: "Soon",
                forecast: "0.4%",
                prior: "0.3%",
                day: "Today",
                time: "23:00",
            },
            {
                title: "Inflation Rate MoM",
                country: "KR",
                icon: "🇰🇷",
                importance: "high",
                actual: "Soon",
                forecast: "0.4%",
                prior: "0.3%",
                day: "Today",
                time: "23:00",
            },
            {
                title: "Inflation Rate MoM",
                country: "KR",
                icon: "🇰🇷",
                importance: "high",
                actual: "Soon",
                forecast: "0.4%",
                prior: "0.3%",
                day: "Today",
                time: "23:00",
            },
            {
                title: "Inflation Rate YoY",
                country: "KR",
                icon: "🇰🇷",
                importance: "high",
                actual: "Soon",
                forecast: "2.1%",
                prior: "2.3%",
                day: "Today",
                time: "23:00",
            },
            {
                title: "Monetary Base YoY",
                country: "JP",
                icon: "🇯🇵",
                importance: "med",
                actual: "—",
                forecast: "—",
                prior: "-9.8%",
                day: "Today",
                time: "23:50",
            },
            {
                title: "Building Permits MoM Prel",
                country: "AU",
                icon: "🇦🇺",
                importance: "med",
                actual: "—",
                forecast: "-5.7%",
                prior: "15.2%",
                day: "Tomorrow",
                time: "00:30",
            },
        ];

        // add a few extra mock events so the slider feels real
        const extraTitles = [
            "Retail Sales MoM",
            "Unemployment Rate",
            "GDP QoQ Prel",
            "Interest Rate Decision",
            "Manufacturing PMI",
            "Services PMI",
            "CPI Core YoY",
            "PPI YoY",
        ];

        const countries = [
            { code: "US", icon: "🇺🇸" },
            { code: "GB", icon: "🇬🇧" },
            { code: "EU", icon: "🇪🇺" },
            { code: "CA", icon: "🇨🇦" },
            { code: "JP", icon: "🇯🇵" },
            { code: "AU", icon: "🇦🇺" },
            { code: "CH", icon: "🇨🇭" },
        ];

        const extras = Array.from({ length: 8 }).map((_, i) => {
            const c = pick(countries);
            const day = i % 3 === 0 ? "Tomorrow" : "Today";
            const d = day === "Today" ? base : tomorrow;

            // spread times across evening / morning
            const t = addMinutes(d, 18 * 60 + i * 35);
            const forecast = jitterPercent(rand(-1.2, 3.2), 0.25);
            const prior = jitterPercent(forecast - rand(-0.7, 0.7), 0.3);

            return {
                id: `extra-${i}`,
                day,
                time: fmtTime(t),
                title: pick(extraTitles),
                country: c.code,
                icon: c.icon,
                importance: i % 4 === 0 ? "high" : i % 2 === 0 ? "med" : "low",
                actual: "—",
                forecast: `${forecast}%`,
                prior: `${prior}%`,
            };
        });

        return [
            ...templates.map((x, i) => ({ ...x, id: `t-${i}` })),
            ...extras,
        ];
    }, [now]);

    return {
        events,
        loading,
        liveTime: fmtLiveTime(now),
    };
}

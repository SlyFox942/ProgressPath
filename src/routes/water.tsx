import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { NavBar } from "~/components/NavBar";
import { Card } from "~/components/Card";
import { ProgressBar } from "~/components/ProgressBar";
import { BarChart } from "~/components/BarChart";

// --------------- types ---------------

interface WaterEntry {
  id: string;
  cups: number;
  time: string;
}

interface WaterPageData {
  entries: WaterEntry[];
  current: number;
  goal: number;
  weeklyData: { day: string; cups: number }[];
  streak: number;
}

// --------------- mock data ---------------

const mockData: WaterPageData = {
  entries: [
    { id: "w1", cups: 1, time: "7:30 AM" },
    { id: "w2", cups: 1, time: "10:00 AM" },
    { id: "w3", cups: 1, time: "12:00 PM" },
    { id: "w4", cups: 1, time: "2:30 PM" },
    { id: "w5", cups: 1, time: "5:00 PM" },
  ],
  current: 5,
  goal: 8,
  weeklyData: [
    { day: "Mon", cups: 7 },
    { day: "Tue", cups: 6 },
    { day: "Wed", cups: 8 },
    { day: "Thu", cups: 5 },
    { day: "Fri", cups: 0 },
    { day: "Sat", cups: 0 },
    { day: "Sun", cups: 0 },
  ],
  streak: 4,
};

// --------------- server function ---------------

const getWaterData = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { sql } = await import("~/db");
    const today = new Date().toISOString().split("T")[0];
    const rows = await sql()`SELECT * FROM water_logs WHERE DATE(logged_at) = ${today} ORDER BY logged_at DESC`;
    if (rows && rows.length > 0) {
      const entries: WaterEntry[] = rows.map((r: any) => ({
        id: r.id,
        cups: r.cups,
        time: new Date(r.logged_at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      }));
      const current = entries.reduce((s, e) => s + e.cups, 0);
      return { ...mockData, entries, current };
    }
  } catch {}
  return mockData;
});

// --------------- route ---------------

export const Route = createFileRoute("/water")({
  loader: () => getWaterData(),
  component: WaterPage,
});

// --------------- page ---------------

function WaterPage() {
  const data = Route.useLoaderData() as WaterPageData;
  const [justLogged, setJustLogged] = useState(false);
  const { entries, current, goal, weeklyData, streak } = data;
  const pct = Math.round((current / goal) * 100);

  const barData = weeklyData.map((d) => ({
    label: d.day,
    value: d.cups,
    color: d.cups >= goal ? "#3b82f6" : d.cups > 0 ? "#93c5fd" : "#e5e7eb",
  }));

  const cupSizes = [
    { label: "½ cup", value: 0.5 },
    { label: "1 cup", value: 1 },
    { label: "2 cups", value: 2 },
  ];

  const logWater = (cups: number) => {
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 1500);
  };

  return (
    <div className="min-h-dvh bg-gray-50">
      <NavBar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">💧 Water Intake</h1>
          <p className="mt-1 text-gray-500">Stay hydrated — track every cup</p>
        </div>

        {/* Main progress display */}
        <Card className="mb-8 text-center">
          <div className="relative mx-auto mb-4 h-36 w-36">
            <svg viewBox="0 0 36 36" className="h-36 w-36 -rotate-90">
              <circle cx="18" cy="18" r="14" fill="none" stroke="#e5e7eb" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="14" fill="none"
                stroke={pct >= 100 ? "#22c55e" : "#3b82f6"}
                strokeWidth="3"
                strokeDasharray={`${Math.min(pct, 100) * 0.88} 88`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-bold ${pct >= 100 ? "text-green-600" : "text-blue-600"}`}>
                {current}
              </span>
              <span className="text-sm text-gray-400">/ {goal} cups</span>
            </div>
          </div>

          <ProgressBar value={current} max={goal} color="blue" size="lg" showPercentage={false} />

          <p className="mt-3 text-lg font-medium text-gray-800">
            {pct >= 100
              ? "🎉 Goal reached! Excellent hydration!"
              : pct >= 75
                ? "Almost there — keep drinking!"
                : pct >= 50
                  ? "Halfway — you're doing great!"
                  : "Start sipping to reach your goal"}
          </p>

          {streak > 1 && (
            <p className="mt-1 text-sm text-amber-600 font-medium">
              🔥 {streak}-day hydration streak!
            </p>
          )}
        </Card>

        {/* Quick-add buttons */}
        <Card title="Log Water" icon="💧" subtitle="Quick add" className="mb-8">
          {justLogged && (
            <div className="mb-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700 font-medium animate-pulse">
              ✅ Water logged!
            </div>
          )}
          <div className="grid grid-cols-3 gap-3">
            {cupSizes.map((size) => (
              <button
                key={size.value}
                type="button"
                onClick={() => logWater(size.cups)}
                className="rounded-xl border-2 border-blue-200 bg-blue-50 py-4 text-center transition-all hover:border-blue-400 hover:bg-blue-100 active:scale-95"
              >
                <div className="text-2xl">💧</div>
                <div className="mt-1 text-sm font-semibold text-blue-700">{size.label}</div>
              </button>
            ))}
          </div>
          <div className="mt-3 text-center">
            <button type="button" className="text-sm text-indigo-600 hover:underline">
              + Custom amount
            </button>
          </div>
        </Card>

        {/* Two-column layout */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Weekly chart */}
          <Card title="This Week" icon="📊">
            <BarChart data={barData} height={180} />
            <div className="mt-3 text-sm text-gray-500 text-center">
              Goal: {goal} cups/day
            </div>
          </Card>

          {/* Today's log */}
          <Card title="Today's Log" icon="📋">
            {entries.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {entries.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between py-2 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">💧</span>
                      <span className="text-sm text-gray-600">{entry.time}</span>
                    </div>
                    <span className="font-medium text-gray-900">{entry.cups} cup{entry.cups !== 1 ? "s" : ""}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-gray-200 pt-3 font-bold">
                  <span className="text-gray-800">Total</span>
                  <span className="text-blue-600">{current} cups</span>
                </div>
              </div>
            ) : (
              <p className="text-center text-gray-400 py-8">No water logged today. Start hydrating!</p>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { NavBar } from "~/components/NavBar";
import { Card } from "~/components/Card";
import { StatCard } from "~/components/StatCard";
import { LineChart } from "~/components/LineChart";

// --------------- types ---------------

interface WeightEntry {
  id: string;
  date: string;
  weight: number;
  bmi: number | null;
  change: number | null;
}

interface WeightPageData {
  entries: WeightEntry[];
  latest: { weight: number; bmi: number | null };
  stats: { start: number | null; change: number | null; lowest: number; highest: number };
}

// --------------- mock data ---------------

const mockData: WeightPageData = {
  entries: [
    { id: "w1", date: "Jul 9", weight: 176.2, bmi: 26.0, change: null },
    { id: "w2", date: "Jul 10", weight: 175.8, bmi: 25.9, change: -0.4 },
    { id: "w3", date: "Jul 11", weight: 175.0, bmi: 25.8, change: -0.8 },
    { id: "w4", date: "Jul 12", weight: 174.3, bmi: 25.7, change: -0.7 },
    { id: "w5", date: "Jul 13", weight: 173.6, bmi: 25.6, change: -0.7 },
    { id: "w6", date: "Jul 14", weight: 173.0, bmi: 25.5, change: -0.6 },
    { id: "w7", date: "Jul 15", weight: 172.4, bmi: 25.4, change: -0.6 },
  ],
  latest: { weight: 172.4, bmi: 25.4 },
  stats: { start: 176.2, change: -3.8, lowest: 172.4, highest: 176.2 },
};

// --------------- server function ---------------

const getWeightData = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { sql } = await import("~/db");
    const rows = await sql()`SELECT * FROM weight_entries ORDER BY logged_at DESC LIMIT 30`;
    if (rows && rows.length > 0) {
      const entries: WeightEntry[] = rows.map((r: any, i: number, arr: any[]) => ({
        id: r.id,
        date: new Date(r.logged_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        weight: r.weight_lbs,
        bmi: r.bmi,
        change: i < arr.length - 1 ? Math.round((r.weight_lbs - arr[i + 1].weight_lbs) * 10) / 10 : null,
      }));
      const weights = entries.map((e) => e.weight);
      return {
        entries,
        latest: { weight: entries[0].weight, bmi: entries[0].bmi },
        stats: {
          start: entries[entries.length - 1].weight,
          change: Math.round((entries[0].weight - entries[entries.length - 1].weight) * 10) / 10,
          lowest: Math.min(...weights),
          highest: Math.max(...weights),
        },
      };
    }
  } catch {}
  return mockData;
});

// --------------- route ---------------

export const Route = createFileRoute("/weight")({
  loader: () => getWeightData(),
  component: WeightPage,
});

// --------------- BMI category ---------------

function bmiCategory(bmi: number | null): { label: string; color: string } {
  if (!bmi) return { label: "Unknown", color: "text-gray-400" };
  if (bmi < 18.5) return { label: "Underweight", color: "text-amber-600" };
  if (bmi < 25) return { label: "Healthy", color: "text-green-600" };
  if (bmi < 30) return { label: "Overweight", color: "text-amber-600" };
  return { label: "Obese", color: "text-red-600" };
}

// --------------- page ---------------

function WeightPage() {
  const data = Route.useLoaderData() as WeightPageData;
  const { entries, latest, stats } = data;
  const bmiCat = bmiCategory(latest.bmi);

  const chartData = [...entries].reverse().map((e) => ({
    label: e.date,
    value: e.weight,
  }));

  return (
    <div className="min-h-dvh bg-gray-50">
      <NavBar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">⚖️ Weight & BMI</h1>
            <p className="mt-1 text-gray-500">Track your weight and monitor trends</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            <span>+</span> Log Weight
          </button>
        </div>

        {/* Stat cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="Current"
            value={latest.weight}
            unit="lbs"
            icon="⚖️"
            color="indigo"
          />
          <StatCard
            label="BMI"
            value={latest.bmi ?? "—"}
            icon="📐"
            color="blue"
            trend={stats.change && stats.change < 0 ? "down" : stats.change && stats.change > 0 ? "up" : "neutral"}
            trendLabel={bmiCat.label}
          />
          <StatCard
            label="Change"
            value={stats.change ? `${stats.change > 0 ? "+" : ""}${stats.change}` : "—"}
            unit="lbs"
            icon={stats.change && stats.change < 0 ? "📉" : "📈"}
            color="green"
            trend={stats.change && stats.change < 0 ? "down" : "up"}
            trendLabel="since start"
          />
          <StatCard
            label="Range"
            value={`${stats.lowest}–${stats.highest}`}
            unit="lbs"
            icon="📏"
            color="amber"
          />
        </div>

        {/* Weight trend chart */}
        <Card title="Weight Trend" icon="📈" subtitle={`Last ${entries.length} entries`} className="mb-6">
          <LineChart data={chartData} color="#6366f1" height={240} />
        </Card>

        {/* History */}
        <Card title="History" icon="📋">
          <div className="divide-y divide-gray-100">
            {entries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div>
                  <div className="font-medium text-gray-900">{entry.weight} lbs</div>
                  <div className="text-sm text-gray-500">{entry.date}</div>
                </div>
                <div className="text-right">
                  {entry.bmi && <div className="text-sm text-gray-600">BMI {entry.bmi}</div>}
                  {entry.change !== null && (
                    <div className={`text-sm font-medium ${entry.change < 0 ? "text-green-600" : entry.change > 0 ? "text-red-600" : "text-gray-400"}`}>
                      {entry.change > 0 ? "+" : ""}{entry.change} lbs
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}

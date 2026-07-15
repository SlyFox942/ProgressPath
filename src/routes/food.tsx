import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { NavBar } from "~/components/NavBar";
import { Card } from "~/components/Card";
import { ProgressBar } from "~/components/ProgressBar";
import { BarChart } from "~/components/BarChart";

// --------------- types ---------------

interface FoodEntry {
  id: string;
  name: string;
  mealType: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
}

interface FoodPageData {
  entries: FoodEntry[];
  totals: { calories: number; protein: number; carbs: number; fat: number };
  goals: { calories: number; protein: number; carbs: number; fat: number };
}

// --------------- mock data ---------------

const mockData: FoodPageData = {
  entries: [
    { id: "1", name: "Oatmeal with berries", mealType: "Breakfast", calories: 320, protein: 10, carbs: 55, fat: 6, time: "8:00 AM" },
    { id: "2", name: "Grilled chicken salad", mealType: "Lunch", calories: 450, protein: 42, carbs: 18, fat: 22, time: "12:30 PM" },
    { id: "3", name: "Protein shake", mealType: "Snack", calories: 180, protein: 25, carbs: 8, fat: 3, time: "4:00 PM" },
    { id: "4", name: "Salmon with quinoa & veggies", mealType: "Dinner", calories: 530, protein: 38, carbs: 45, fat: 18, time: "7:00 PM" },
  ],
  totals: { calories: 1480, protein: 115, carbs: 126, fat: 49 },
  goals: { calories: 2100, protein: 150, carbs: 250, fat: 70 },
};

// --------------- server function ---------------

const getFoodData = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { sql } = await import("~/db");
    const today = new Date().toISOString().split("T")[0];
    const rows = await sql()`SELECT * FROM food_logs WHERE DATE(logged_at) = ${today} ORDER BY logged_at DESC`;
    if (rows && rows.length > 0) {
      // Transform DB rows to FoodEntry[]
      const entries: FoodEntry[] = rows.map((r: any) => ({
        id: r.id,
        name: r.name,
        mealType: r.meal_type || "Snack",
        calories: r.calories,
        protein: r.protein_g || 0,
        carbs: r.carbs_g || 0,
        fat: r.fat_g || 0,
        time: new Date(r.logged_at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      }));
      const totals = {
        calories: entries.reduce((s, e) => s + e.calories, 0),
        protein: entries.reduce((s, e) => s + e.protein, 0),
        carbs: entries.reduce((s, e) => s + e.carbs, 0),
        fat: entries.reduce((s, e) => s + e.fat, 0),
      };
      return { entries, totals, goals: mockData.goals };
    }
  } catch {}
  return mockData;
});

// --------------- route ---------------

export const Route = createFileRoute("/food")({
  loader: () => getFoodData(),
  component: FoodPage,
});

// --------------- meal type icon ---------------

function mealIcon(type: string) {
  switch (type.toLowerCase()) {
    case "breakfast": return "🌅";
    case "lunch": return "☀️";
    case "dinner": return "🌙";
    default: return "🍿";
  }
}

// --------------- page ---------------

function FoodPage() {
  const data = Route.useLoaderData() as FoodPageData;
  const [activeTab, setActiveTab] = useState<"log" | "summary">("log");
  const { entries, totals, goals } = data;

  const caloriePct = Math.round((totals.calories / goals.calories) * 100);
  const macroChartData = [
    { label: "Protein", value: totals.protein, color: "#ef4444" },
    { label: "Carbs", value: totals.carbs, color: "#f59e0b" },
    { label: "Fat", value: totals.fat, color: "#3b82f6" },
  ];

  return (
    <div className="min-h-dvh bg-gray-50">
      <NavBar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">🍎 Food Tracker</h1>
            <p className="mt-1 text-gray-500">Log meals and track daily nutrition</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            <span>+</span> Add Meal
          </button>
        </div>

        {/* Daily summary bar */}
        <div className="mb-6 rounded-xl bg-white border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="relative h-20 w-20 flex-shrink-0">
              <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#e5e7eb" strokeWidth="4" />
                <circle
                  cx="18" cy="18" r="14" fill="none"
                  stroke={caloriePct > 100 ? "#ef4444" : "#f59e0b"}
                  strokeWidth="4"
                  strokeDasharray={`${Math.min(caloriePct, 100) * 0.88} 88`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className={`text-lg font-bold ${caloriePct > 100 ? "text-red-600" : "text-amber-600"}`}>{totals.calories}</span>
                <span className="text-[10px] text-gray-400">{goals.calories}</span>
              </div>
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-gray-700">Calories</div>
              <ProgressBar value={totals.calories} max={goals.calories} color={caloriePct > 100 ? "red" : "amber"} size="md" showPercentage={false} />
            </div>
          </div>
          <div className="mt-3 flex justify-between text-sm">
            <span className="text-gray-500">Protein <strong className="text-gray-800">{totals.protein}g</strong></span>
            <span className="text-gray-500">Carbs <strong className="text-gray-800">{totals.carbs}g</strong></span>
            <span className="text-gray-500">Fat <strong className="text-gray-800">{totals.fat}g</strong></span>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-4 flex gap-1 rounded-lg bg-gray-100 p-1 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("log")}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${activeTab === "log" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
          >
            Meal Log
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("summary")}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${activeTab === "summary" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
          >
            Macro Summary
          </button>
        </div>

        {activeTab === "log" ? (
          /* Meal Log */
          <div className="space-y-3">
            {entries.map((entry) => (
              <div key={entry.id} className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <span className="text-2xl" role="img" aria-label={entry.mealType}>{mealIcon(entry.mealType)}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900">{entry.name}</div>
                  <div className="text-sm text-gray-500">
                    {entry.mealType} · {entry.time} · P:{entry.protein}g C:{entry.carbs}g F:{entry.fat}g
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">{entry.calories}</div>
                  <div className="text-xs text-gray-400">cal</div>
                </div>
              </div>
            ))}
            {entries.length === 0 && (
              <Card>
                <p className="text-center text-gray-400 py-8">No meals logged today. Add your first meal!</p>
              </Card>
            )}
          </div>
        ) : (
          /* Macro Summary */
          <div className="grid gap-6 md:grid-cols-2">
            <Card title="Macro Breakdown" icon="🥗">
              <BarChart data={macroChartData} height={200} />
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Protein goal</span>
                  <span className="font-medium">{totals.protein}/{goals.protein}g</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Carbs goal</span>
                  <span className="font-medium">{totals.carbs}/{goals.carbs}g</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Fat goal</span>
                  <span className="font-medium">{totals.fat}/{goals.fat}g</span>
                </div>
              </div>
            </Card>
            <Card title="Calorie Distribution" icon="📊">
              <div className="space-y-3">
                {entries.map((entry) => {
                  const pct = Math.round((entry.calories / Math.max(totals.calories, 1)) * 100);
                  return (
                    <div key={entry.id}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{entry.name}</span>
                        <span className="font-medium">{entry.calories} cal ({pct}%)</span>
                      </div>
                      <ProgressBar value={entry.calories} max={totals.calories} size="sm" color="indigo" showPercentage={false} />
                    </div>
                  );
                })}
                {entries.length === 0 && <p className="text-gray-400 text-center py-4">No data</p>}
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { NavBar } from "~/components/NavBar";
import { Card } from "~/components/Card";
import { StatCard } from "~/components/StatCard";
import { ProgressBar } from "~/components/ProgressBar";
import { BarChart } from "~/components/BarChart";

// --------------- types ---------------

interface ExerciseEntry {
  id: string;
  name: string;
  category: string;
  duration: number;
  calories: number;
  time: string;
}

interface Routine {
  id: string;
  name: string;
  description: string;
  exercises: { name: string; sets?: number; reps?: number; duration?: number }[];
}

interface ExercisePageData {
  todayEntries: ExerciseEntry[];
  weekSummary: { day: string; minutes: number }[];
  totalMinutes: number;
  totalCalories: number;
  goalMinutes: number;
  routines: Routine[];
}

// --------------- mock data ---------------

const mockData: ExercisePageData = {
  todayEntries: [
    { id: "e1", name: "Morning Run", category: "Cardio", duration: 25, calories: 220, time: "7:00 AM" },
    { id: "e2", name: "Push-ups & Planks", category: "Strength", duration: 10, calories: 100, time: "6:00 PM" },
  ],
  weekSummary: [
    { day: "Mon", minutes: 0 },
    { day: "Tue", minutes: 30 },
    { day: "Wed", minutes: 45 },
    { day: "Thu", minutes: 35 },
    { day: "Fri", minutes: 0 },
    { day: "Sat", minutes: 0 },
    { day: "Sun", minutes: 0 },
  ],
  totalMinutes: 35,
  totalCalories: 320,
  goalMinutes: 45,
  routines: [
    {
      id: "r1",
      name: "Quick Morning Routine",
      description: "A fast full-body wakeup workout",
      exercises: [
        { name: "Jumping Jacks", duration: 2 },
        { name: "Push-ups", sets: 3, reps: 15 },
        { name: "Bodyweight Squats", sets: 3, reps: 20 },
        { name: "Plank", duration: 1 },
      ],
    },
    {
      id: "r2",
      name: "HIIT Blast",
      description: "High-intensity interval training for fat burning",
      exercises: [
        { name: "Burpees", sets: 3, reps: 10 },
        { name: "Mountain Climbers", duration: 1 },
        { name: "High Knees", duration: 1 },
        { name: "Rest", duration: 1 },
      ],
    },
  ],
};

// --------------- server function ---------------

const getExerciseData = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { sql } = await import("~/db");
    const today = new Date().toISOString().split("T")[0];
    const rows = await sql()`SELECT * FROM exercise_logs WHERE DATE(logged_at) = ${today} ORDER BY logged_at DESC`;
    if (rows && rows.length > 0) {
      const todayEntries: ExerciseEntry[] = rows.map((r: any) => ({
        id: r.id,
        name: r.name,
        category: r.category || "Other",
        duration: r.duration_min,
        calories: r.calories_burned,
        time: new Date(r.logged_at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      }));
      return {
        ...mockData,
        todayEntries,
        totalMinutes: todayEntries.reduce((s, e) => s + e.duration, 0),
        totalCalories: todayEntries.reduce((s, e) => s + e.calories, 0),
      };
    }
  } catch {}
  return mockData;
});

// --------------- route ---------------

export const Route = createFileRoute("/exercise")({
  loader: () => getExerciseData(),
  component: ExercisePage,
});

// --------------- category icon ---------------

function catIcon(cat: string) {
  switch (cat.toLowerCase()) {
    case "cardio": return "🏃";
    case "strength": return "🏋️";
    case "flexibility": return "🧘";
    default: return "🎯";
  }
}

// --------------- page ---------------

function ExercisePage() {
  const data = Route.useLoaderData() as ExercisePageData;
  const [activeTab, setActiveTab] = useState<"log" | "routines" | "weekly">("log");
  const { todayEntries, weekSummary, totalMinutes, totalCalories, goalMinutes, routines } = data;

  const barData = weekSummary.map((d) => ({ label: d.day, value: d.minutes, color: d.minutes > 0 ? "#22c55e" : "#e5e7eb" }));

  return (
    <div className="min-h-dvh bg-gray-50">
      <NavBar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">🏃 Exercise</h1>
            <p className="mt-1 text-gray-500">Track workouts and routines</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            <span>+</span> Log Workout
          </button>
        </div>

        {/* Stat cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatCard label="Today" value={totalMinutes} unit="min" icon="⏱️" color="green" />
          <StatCard label="Calories" value={totalCalories} unit="burned" icon="🔥" color="amber" />
          <StatCard
            label="Goal"
            value={`${Math.round((totalMinutes / goalMinutes) * 100)}%`}
            icon="🎯"
            color="indigo"
            trend={totalMinutes >= goalMinutes ? "up" : "neutral"}
            trendLabel={totalMinutes >= goalMinutes ? "Complete!" : `${goalMinutes - totalMinutes} min to go`}
          />
        </div>

        {/* Tabs */}
        <div className="mb-4 flex gap-1 rounded-lg bg-gray-100 p-1 w-fit">
          {(["log", "routines", "weekly"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors capitalize ${activeTab === tab ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
            >
              {tab === "weekly" ? "This Week" : tab}
            </button>
          ))}
        </div>

        {activeTab === "log" && (
          <div>
            {/* Goal progress */}
            <Card className="mb-6">
              <ProgressBar value={totalMinutes} max={goalMinutes} label="Daily Goal" color="green" size="lg" />
              <p className="mt-2 text-sm text-gray-500">
                {totalMinutes >= goalMinutes
                  ? "✅ You've hit your daily exercise goal!"
                  : `${goalMinutes - totalMinutes} minutes remaining to reach your goal`}
              </p>
            </Card>

            {/* Today's workouts */}
            <h2 className="mb-3 text-lg font-semibold text-gray-800">Today's Workouts</h2>
            <div className="space-y-3">
              {todayEntries.map((entry) => (
                <div key={entry.id} className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <span className="text-2xl">{catIcon(entry.category)}</span>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">{entry.name}</div>
                    <div className="text-sm text-gray-500">{entry.category} · {entry.time}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900">{entry.duration} min</div>
                    <div className="text-xs text-gray-400">{entry.calories} cal</div>
                  </div>
                </div>
              ))}
              {todayEntries.length === 0 && (
                <Card><p className="text-center text-gray-400 py-8">No workouts logged today. Get moving!</p></Card>
              )}
            </div>
          </div>
        )}

        {activeTab === "routines" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800">Saved Routines</h2>
            {routines.map((routine) => (
              <Card key={routine.id} title={routine.name} subtitle={routine.description} icon="📋">
                <ul className="space-y-2">
                  {routine.exercises.map((ex, i) => (
                    <li key={i} className="flex items-center justify-between text-sm text-gray-700">
                      <span>{ex.name}</span>
                      <span className="text-gray-400">
                        {ex.sets && ex.reps ? `${ex.sets}×${ex.reps}` : ex.duration ? `${ex.duration} min` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="mt-4 w-full rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
                >
                  Start Routine
                </button>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "weekly" && (
          <Card title="Weekly Activity" icon="📊">
            <BarChart data={barData} height={200} />
            <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
              <span>Total this week</span>
              <span className="font-bold text-gray-800">{weekSummary.reduce((s, d) => s + d.minutes, 0)} min</span>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Card } from "~/components/Card";
import { StatCard } from "~/components/StatCard";
import { ProgressBar } from "~/components/ProgressBar";
import { NavBar } from "~/components/NavBar";

// --------------- types ---------------

interface DashboardData {
  date: string;
  calories: { consumed: number; goal: number };
  macros: { protein: number; carbs: number; fat: number };
  water: { current: number; goal: number };
  weight: { latest: number | null; unit: string; trend: "up" | "down" | "neutral"; change: number };
  exercise: { minutes: number; goal: number; caloriesBurned: number };
  tip: string;
}

// --------------- mock data (fallback when DB is unavailable) ---------------

const mockDashboard: DashboardData = {
  date: new Date().toISOString().split("T")[0],
  calories: { consumed: 1480, goal: 2100 },
  macros: { protein: 92, carbs: 145, fat: 48 },
  water: { current: 5, goal: 8 },
  weight: { latest: 172.4, unit: "lbs", trend: "down", change: -1.2 },
  exercise: { minutes: 35, goal: 45, caloriesBurned: 320 },
  tip: "Drinking a glass of water before meals can help you feel fuller and eat less.",
};

// --------------- server function ---------------

const getDashboardData = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { sql } = await import("~/db");

    // Try to fetch today's summary from the database
    const today = new Date().toISOString().split("T")[0];

    const [calRows] = await Promise.all([
      sql()`SELECT SUM(calories) as total FROM food_logs WHERE DATE(logged_at) = ${today}`,
    ]);

    // If we got data back, build a real response
    if (calRows && calRows.length > 0) {
      // In a full implementation we'd query all tables and assemble the dashboard
      // For now, if the DB is connected but no schema exists, fall back to mock
      return mockDashboard;
    }

    return mockDashboard;
  } catch {
    // Database not available — use mock data
    return mockDashboard;
  }
});

// --------------- route ---------------

export const Route = createFileRoute("/")({
  loader: () => getDashboardData(),
  component: Dashboard,
});

// --------------- page ---------------

function Dashboard() {
  const data = Route.useLoaderData();
  const d = data as DashboardData;

  const macroTotal =
    d.macros.protein * 4 + d.macros.carbs * 4 + d.macros.fat * 9;

  return (
    <div className="min-h-dvh bg-gray-50">
      <NavBar />

      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Today's Overview
          </h1>
          <p className="mt-1 text-gray-500">
            {new Date(d.date + "T00:00:00").toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Stat cards row */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            label="Calories"
            value={d.calories.consumed}
            unit={`/ ${d.calories.goal}`}
            icon="🔥"
            color="amber"
            trend={d.calories.consumed < d.calories.goal ? "up" : "down"}
            trendLabel={
              d.calories.consumed < d.calories.goal
                ? `${d.calories.goal - d.calories.consumed} remaining`
                : `${d.calories.consumed - d.calories.goal} over`
            }
          />
          <StatCard
            label="Water"
            value={d.water.current}
            unit={`/ ${d.water.goal} cups`}
            icon="💧"
            color="blue"
          />
          <StatCard
            label="Exercise"
            value={d.exercise.minutes}
            unit="min"
            icon="🏃"
            color="green"
            trend={
              d.exercise.minutes >= d.exercise.goal
                ? "up"
                : d.exercise.minutes > 0
                  ? "neutral"
                  : "down"
            }
            trendLabel={`${d.exercise.caloriesBurned} cal burned`}
          />
          <StatCard
            label="Weight"
            value={d.weight.latest ?? "—"}
            unit={d.weight.latest ? d.weight.unit : ""}
            icon="⚖️"
            color="indigo"
            trend={d.weight.latest ? d.weight.trend : "neutral"}
            trendLabel={
              d.weight.latest
                ? `${d.weight.change > 0 ? "+" : ""}${d.weight.change} ${d.weight.unit}`
                : "No data"
            }
          />
        </div>

        {/* Progress & details row */}
        <div className="mb-8 grid gap-6 md:grid-cols-2">
          {/* Calorie progress */}
          <Card title="Calories" icon="🔥" subtitle="Daily intake">
            <ProgressBar
              value={d.calories.consumed}
              max={d.calories.goal}
              color={d.calories.consumed > d.calories.goal ? "red" : "amber"}
              size="lg"
            />
            <div className="mt-3 text-sm text-gray-500">
              {d.calories.consumed < d.calories.goal
                ? `${d.calories.goal - d.calories.consumed} calories remaining`
                : `${d.calories.consumed - d.calories.goal} calories over goal`}
            </div>
          </Card>

          {/* Water progress */}
          <Card title="Water Intake" icon="💧" subtitle="Stay hydrated">
            <ProgressBar
              value={d.water.current}
              max={d.water.goal}
              color="blue"
              size="lg"
              label="Cups"
            />
            <div className="mt-3 text-sm text-gray-500">
              {d.water.current >= d.water.goal
                ? "🎉 Goal reached! Great job staying hydrated."
                : `${d.water.goal - d.water.current} more cups to reach your goal`}
            </div>
          </Card>

          {/* Macro breakdown */}
          <Card title="Macronutrients" icon="🥗" subtitle="Today's breakdown">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="w-16 text-sm font-medium text-gray-600">Protein</span>
                <div className="flex-1">
                  <ProgressBar
                    value={d.macros.protein}
                    max={150}
                    color="red"
                    size="sm"
                    showPercentage={false}
                  />
                </div>
                <span className="w-20 text-right text-sm tabular-nums text-gray-700">
                  {d.macros.protein}g
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-16 text-sm font-medium text-gray-600">Carbs</span>
                <div className="flex-1">
                  <ProgressBar
                    value={d.macros.carbs}
                    max={250}
                    color="amber"
                    size="sm"
                    showPercentage={false}
                  />
                </div>
                <span className="w-20 text-right text-sm tabular-nums text-gray-700">
                  {d.macros.carbs}g
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-16 text-sm font-medium text-gray-600">Fat</span>
                <div className="flex-1">
                  <ProgressBar
                    value={d.macros.fat}
                    max={70}
                    color="blue"
                    size="sm"
                    showPercentage={false}
                  />
                </div>
                <span className="w-20 text-right text-sm tabular-nums text-gray-700">
                  {d.macros.fat}g
                </span>
              </div>
              <div className="border-t border-gray-100 pt-2 text-right text-sm text-gray-500">
                Total: {macroTotal} cal
              </div>
            </div>
          </Card>

          {/* Exercise summary */}
          <Card title="Exercise" icon="🏋️" subtitle="Today's activity">
            <ProgressBar
              value={d.exercise.minutes}
              max={d.exercise.goal}
              color="green"
              size="lg"
              label="Minutes"
            />
            <div className="mt-3 text-sm text-gray-500">
              {d.exercise.minutes >= d.exercise.goal
                ? "✅ Daily exercise goal complete!"
                : `${d.exercise.goal - d.exercise.minutes} minutes to go — ${d.exercise.caloriesBurned} calories burned so far`}
            </div>
          </Card>
        </div>

        {/* Daily Tip */}
        <Card title="Daily Tip" icon="💡" subtitle="Personalized insight">
          <p className="text-gray-700">{d.tip}</p>
        </Card>
      </main>
    </div>
  );
}

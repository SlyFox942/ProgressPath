import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { NavBar } from "~/components/NavBar";
import { Card } from "~/components/Card";

// --------------- types ---------------

interface Tip {
  id: string;
  category: string;
  message: string;
  isRead: boolean;
  date: string;
  icon: string;
}

interface TipsPageData {
  tips: Tip[];
  categories: string[];
  dailyTip: Tip;
}

// --------------- mock data ---------------

const allTips: Tip[] = [
  { id: "1", category: "nutrition", message: "Add a handful of spinach to your smoothie — you won't taste it, but you'll get iron and vitamins.", isRead: false, date: "Today", icon: "🥬" },
  { id: "2", category: "hydration", message: "Drinking a glass of water before meals can help you feel fuller and eat less.", isRead: false, date: "Today", icon: "💧" },
  { id: "3", category: "exercise", message: "Even a 10-minute walk after lunch improves digestion and boosts energy.", isRead: false, date: "Today", icon: "🚶" },
  { id: "4", category: "general", message: "Consistency beats intensity — small daily habits compound into big results.", isRead: true, date: "Yesterday", icon: "📅" },
  { id: "5", category: "sleep", message: "Aim for 7-9 hours of sleep — it's when your body repairs muscle and regulates hunger hormones.", isRead: true, date: "Yesterday", icon: "😴" },
  { id: "6", category: "nutrition", message: "Eat protein with every meal — it keeps you full and supports muscle recovery.", isRead: true, date: "Jul 13", icon: "🥚" },
  { id: "7", category: "exercise", message: "Try the 20-20-20 rule: every 20 minutes, look at something 20 feet away for 20 seconds.", isRead: true, date: "Jul 13", icon: "👀" },
  { id: "8", category: "hydration", message: "Your body is about 60% water — staying hydrated affects everything from mood to metabolism.", isRead: true, date: "Jul 12", icon: "🌊" },
  { id: "9", category: "general", message: "Meal prep on Sundays saves time and helps you make healthier choices all week.", isRead: true, date: "Jul 12", icon: "🍱" },
  { id: "10", category: "nutrition", message: "Replace refined carbs with whole grains — they have more fiber and keep you full longer.", isRead: true, date: "Jul 11", icon: "🌾" },
];

const categories = ["all", "nutrition", "hydration", "exercise", "sleep", "general"];

const dailyTip: Tip = allTips[0];

// --------------- server function ---------------

const getTipsData = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { sql } = await import("~/db");
    const rows = await sql()`SELECT * FROM tips ORDER BY created_at DESC LIMIT 50`;
    if (rows && rows.length > 0) {
      const tips: Tip[] = rows.map((r: any) => ({
        id: r.id,
        category: r.category || "general",
        message: r.message,
        isRead: r.is_read,
        date: new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        icon: catEmoji(r.category),
      }));
      return { tips, categories, dailyTip: tips[0] };
    }
  } catch {}
  return { tips: allTips, categories, dailyTip };
});

function catEmoji(cat: string): string {
  const map: Record<string, string> = {
    nutrition: "🥬", hydration: "💧", exercise: "🏃", sleep: "😴", general: "💡",
  };
  return map[cat] || "💡";
}

// --------------- route ---------------

export const Route = createFileRoute("/tips")({
  loader: () => getTipsData(),
  component: TipsPage,
});

// --------------- page ---------------

function TipsPage() {
  const data = Route.useLoaderData() as TipsPageData;
  const [filter, setFilter] = useState("all");
  const { tips, categories, dailyTip } = data;

  const filteredTips = filter === "all" ? tips : tips.filter((t) => t.category === filter);

  return (
    <div className="min-h-dvh bg-gray-50">
      <NavBar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">💡 Tips & Insights</h1>
          <p className="mt-1 text-gray-500">Personalized health tips based on your data</p>
        </div>

        {/* Daily tip hero */}
        <Card className="mb-8 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white">
          <div className="flex items-start gap-4">
            <span className="rounded-xl bg-indigo-100 p-3 text-3xl">{dailyTip.icon}</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 capitalize">
                  {dailyTip.category}
                </span>
                <span className="text-xs text-gray-400">Daily tip</span>
              </div>
              <p className="mt-2 text-lg text-gray-800 leading-relaxed">{dailyTip.message}</p>
            </div>
          </div>
        </Card>

        {/* Category filter */}
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
                filter === cat
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {cat === "all" ? "All Tips" : cat}
            </button>
          ))}
        </div>

        {/* Tips grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredTips.map((tip) => (
            <Card key={tip.id} className={tip.isRead ? "opacity-75" : ""}>
              <div className="flex gap-3">
                <span className="mt-0.5 text-2xl">{tip.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 capitalize">
                      {tip.category}
                    </span>
                    <span className="text-xs text-gray-400">{tip.date}</span>
                    {!tip.isRead && (
                      <span className="h-2 w-2 rounded-full bg-indigo-500" title="New" />
                    )}
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{tip.message}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredTips.length === 0 && (
          <Card>
            <p className="text-center text-gray-400 py-8">No tips in this category yet. Check back soon!</p>
          </Card>
        )}
      </main>
    </div>
  );
}

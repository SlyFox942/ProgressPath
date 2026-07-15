/**
 * Seed script for VitalTrack.
 *
 * Populates the database with sample data for development and testing.
 * Usage:
 *   import { seed } from "~/db/seed";
 *   await seed();
 */

import { sql } from "~/db";

export async function seed() {
  const db = sql();

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  const twoDaysAgo = new Date(Date.now() - 172800000).toISOString().split("T")[0];

  // ── Demo user ──────────────────────────────────────────────────────────
  const userId = "demo-user-001";

  await db`
    INSERT INTO users (id, email, name, goal_calories, goal_water_cups, goal_exercise_min, goal_protein_g, goal_carbs_g, goal_fat_g)
    VALUES (${userId}, 'demo@vitaltrack.app', 'Alex', 2100, 8, 45, 150, 250, 70)
    ON CONFLICT (id) DO NOTHING
  `;

  // ── Food logs ──────────────────────────────────────────────────────────
  const foods = [
    { id: "food-001", name: "Oatmeal with berries", meal_type: "breakfast", calories: 320, protein_g: 10, carbs_g: 55, fat_g: 6, logged_at: `${today}T08:00:00Z` },
    { id: "food-002", name: "Grilled chicken salad", meal_type: "lunch", calories: 450, protein_g: 42, carbs_g: 18, fat_g: 22, logged_at: `${today}T12:30:00Z` },
    { id: "food-003", name: "Protein shake", meal_type: "snack", calories: 180, protein_g: 25, carbs_g: 8, fat_g: 3, logged_at: `${today}T16:00:00Z` },
    { id: "food-004", name: "Salmon with quinoa", meal_type: "dinner", calories: 530, protein_g: 38, carbs_g: 45, fat_g: 18, logged_at: `${today}T19:00:00Z` },
    { id: "food-005", name: "Greek yogurt", meal_type: "snack", calories: 140, protein_g: 14, carbs_g: 10, fat_g: 4, logged_at: `${yesterday}T15:00:00Z` },
    { id: "food-006", name: "Turkey sandwich", meal_type: "lunch", calories: 380, protein_g: 30, carbs_g: 35, fat_g: 12, logged_at: `${yesterday}T12:00:00Z` },
  ];

  for (const f of foods) {
    await db`
      INSERT INTO food_logs (id, user_id, name, meal_type, calories, protein_g, carbs_g, fat_g, logged_at)
      VALUES (${f.id}, ${userId}, ${f.name}, ${f.meal_type}, ${f.calories}, ${f.protein_g}, ${f.carbs_g}, ${f.fat_g}, ${f.logged_at}::timestamptz)
      ON CONFLICT (id) DO NOTHING
    `;
  }

  // ── Weight entries ─────────────────────────────────────────────────────
  const weights = [
    { id: "w-001", weight_lbs: 175.0, logged_at: twoDaysAgo },
    { id: "w-002", weight_lbs: 173.6, logged_at: yesterday },
    { id: "w-003", weight_lbs: 172.4, logged_at: today },
  ];

  for (const w of weights) {
    await db`
      INSERT INTO weight_entries (id, user_id, weight_lbs, bmi, logged_at)
      VALUES (${w.id}, ${userId}, ${w.weight_lbs}, ROUND(${w.weight_lbs} * 703 / (69 * 69)::numeric, 1), ${w.logged_at}::date)
      ON CONFLICT (id) DO NOTHING
    `;
  }

  // ── Exercise logs ──────────────────────────────────────────────────────
  const exercises = [
    { id: "ex-001", name: "Morning run", category: "cardio", duration_min: 25, calories_burned: 220, logged_at: `${today}T07:00:00Z` },
    { id: "ex-002", name: "Push-ups & planks", category: "strength", duration_min: 10, calories_burned: 100, logged_at: `${today}T18:00:00Z` },
    { id: "ex-003", name: "HIIT workout", category: "cardio", duration_min: 30, calories_burned: 350, logged_at: `${yesterday}T07:00:00Z` },
  ];

  for (const e of exercises) {
    await db`
      INSERT INTO exercise_logs (id, user_id, name, category, duration_min, calories_burned, logged_at)
      VALUES (${e.id}, ${userId}, ${e.name}, ${e.category}, ${e.duration_min}, ${e.calories_burned}, ${e.logged_at}::timestamptz)
      ON CONFLICT (id) DO NOTHING
    `;
  }

  // ── Water logs ─────────────────────────────────────────────────────────
  const waterEntries = [
    { id: "wat-001", cups: 1, logged_at: `${today}T07:30:00Z` },
    { id: "wat-002", cups: 1, logged_at: `${today}T10:00:00Z` },
    { id: "wat-003", cups: 1, logged_at: `${today}T12:00:00Z` },
    { id: "wat-004", cups: 1, logged_at: `${today}T14:30:00Z` },
    { id: "wat-005", cups: 1, logged_at: `${today}T17:00:00Z` },
  ];

  for (const w of waterEntries) {
    await db`
      INSERT INTO water_logs (id, user_id, cups, logged_at)
      VALUES (${w.id}, ${userId}, ${w.cups}, ${w.logged_at}::timestamptz)
      ON CONFLICT (id) DO NOTHING
    `;
  }

  // ── Tips ───────────────────────────────────────────────────────────────
  const tips = [
    { id: "tip-001", category: "nutrition", message: "Try adding a handful of spinach to your smoothie — you won't taste it, but you'll get iron and vitamins." },
    { id: "tip-002", category: "hydration", message: "Drinking a glass of water before meals can help you feel fuller and eat less." },
    { id: "tip-003", category: "exercise", message: "Even a 10-minute walk after lunch improves digestion and boosts energy." },
    { id: "tip-004", category: "general", message: "Consistency beats intensity — small daily habits compound into big results." },
    { id: "tip-005", category: "sleep", message: "Aim for 7-9 hours of sleep — it's when your body repairs muscle and regulates hunger hormones." },
  ];

  for (const t of tips) {
    await db`
      INSERT INTO tips (id, user_id, category, message)
      VALUES (${t.id}, ${userId}, ${t.category}, ${t.message})
      ON CONFLICT (id) DO NOTHING
    `;
  }

  return { success: true, message: "Seed complete — sample data inserted." };
}

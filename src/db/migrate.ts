/**
 * Database migration script for VitalTrack.
 *
 * Run this once (manually or via an admin endpoint) to create the initial schema.
 * Usage:
 *   import { migrate } from "~/db/migrate";
 *   await migrate();
 */

import { sql } from "~/db";

export async function migrate() {
  const db = sql();

  // ── Users ──────────────────────────────────────────────────────────────
  await db`CREATE TABLE IF NOT EXISTS users (
    id          TEXT PRIMARY KEY,
    email       TEXT NOT NULL UNIQUE,
    name        TEXT,
    goal_calories   INTEGER DEFAULT 2100,
    goal_water_cups INTEGER DEFAULT 8,
    goal_exercise_min INTEGER DEFAULT 45,
    goal_protein_g  INTEGER DEFAULT 150,
    goal_carbs_g    INTEGER DEFAULT 250,
    goal_fat_g      INTEGER DEFAULT 70,
    created_at  TIMESTAMPTZ DEFAULT now(),
    updated_at  TIMESTAMPTZ DEFAULT now()
  )`;

  // ── Food logs ──────────────────────────────────────────────────────────
  await db`CREATE TABLE IF NOT EXISTS food_logs (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    meal_type   TEXT DEFAULT 'snack',   -- breakfast, lunch, dinner, snack
    calories    INTEGER NOT NULL,
    protein_g   REAL DEFAULT 0,
    carbs_g     REAL DEFAULT 0,
    fat_g       REAL DEFAULT 0,
    serving     TEXT,
    logged_at   TIMESTAMPTZ DEFAULT now(),
    created_at  TIMESTAMPTZ DEFAULT now()
  )`;

  await db`CREATE INDEX IF NOT EXISTS idx_food_logs_user_date
    ON food_logs (user_id, logged_at DESC)`;

  // ── Weight entries ─────────────────────────────────────────────────────
  await db`CREATE TABLE IF NOT EXISTS weight_entries (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    weight_lbs  REAL NOT NULL,
    bmi         REAL,
    notes       TEXT,
    logged_at   DATE NOT NULL DEFAULT (CURRENT_DATE),
    created_at  TIMESTAMPTZ DEFAULT now()
  )`;

  await db`CREATE INDEX IF NOT EXISTS idx_weight_entries_user_date
    ON weight_entries (user_id, logged_at DESC)`;

  await db`CREATE UNIQUE INDEX IF NOT EXISTS idx_weight_entries_user_day
    ON weight_entries (user_id, logged_at)`;

  // ── Exercise logs ──────────────────────────────────────────────────────
  await db`CREATE TABLE IF NOT EXISTS exercise_logs (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    category    TEXT DEFAULT 'other',   -- cardio, strength, flexibility, other
    duration_min INTEGER NOT NULL,
    calories_burned INTEGER DEFAULT 0,
    notes       TEXT,
    logged_at   TIMESTAMPTZ DEFAULT now(),
    created_at  TIMESTAMPTZ DEFAULT now()
  )`;

  await db`CREATE INDEX IF NOT EXISTS idx_exercise_logs_user_date
    ON exercise_logs (user_id, logged_at DESC)`;

  // ── Exercise routines (premium feature) ────────────────────────────────
  await db`CREATE TABLE IF NOT EXISTS exercise_routines (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    description TEXT,
    exercises    TEXT,   -- JSON array of { name, sets, reps, duration }
    is_default  BOOLEAN DEFAULT false,
    created_at  TIMESTAMPTZ DEFAULT now()
  )`;

  // ── Water logs ─────────────────────────────────────────────────────────
  await db`CREATE TABLE IF NOT EXISTS water_logs (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    cups        REAL NOT NULL DEFAULT 1,
    logged_at   TIMESTAMPTZ DEFAULT now(),
    created_at  TIMESTAMPTZ DEFAULT now()
  )`;

  await db`CREATE INDEX IF NOT EXISTS idx_water_logs_user_date
    ON water_logs (user_id, logged_at DESC)`;

  // ── Tips (personalized hints) ──────────────────────────────────────────
  await db`CREATE TABLE IF NOT EXISTS tips (
    id          TEXT PRIMARY KEY,
    user_id     TEXT,
    category    TEXT DEFAULT 'general',
    message     TEXT NOT NULL,
    is_read     BOOLEAN DEFAULT false,
    created_at  TIMESTAMPTZ DEFAULT now()
  )`;

  await db`CREATE INDEX IF NOT EXISTS idx_tips_user
    ON tips (user_id, created_at DESC)`;

  return { success: true, message: "Migration complete — all tables created." };
}

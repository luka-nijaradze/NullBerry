import type { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getAllLessons } from "@/lib/content";
import { COSMETICS, priceOf } from "@/lib/cosmetics/catalog";
import { levelFromXp, totalXpForLevel } from "@/lib/gamification";
import { createTestDatabase, signUp } from "../db/supabase-stub";

/*
 * Stress tests for the progress Server Actions, run against the REAL migrations in PGlite.
 * They do what a learner spamming buttons does: fire the same request many times at once,
 * and check that XP, coins, levels and purchases still add up exactly.
 */

let db: PGlite;
let userId: string;

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ refresh: () => {} }));
vi.mock("@/lib/auth/session", () => ({
  getCurrentUser: async () => ({ id: userId, email: "tester@example.test" }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  isAdminConfigured: () => true,
  createAdminClient: () => fakeSupabase(db),
}));

// Imported after the mocks above.
const { completeLesson, buyCosmetic, equipCosmetic } = await import("@/lib/progress/actions");

beforeEach(async () => {
  db = await createTestDatabase();
  userId = await signUp(db, "tester@example.test", { display_name: "Tester" });
});

const lessons = getAllLessons();

async function profile() {
  const { rows } = await db.query<{ total_xp: number; coins: number; current_streak: number }>(
    "select total_xp, coins, current_streak from public.profiles where id = $1",
    [userId],
  );
  return rows[0];
}

async function completions() {
  const { rows } = await db.query<{ n: number }>(
    "select count(*)::int as n from public.lesson_completions where user_id = $1",
    [userId],
  );
  return rows[0].n;
}

describe("completeLesson under spam clicks", () => {
  it("awards a lesson's XP and coins once, however many times Check is clicked at once", async () => {
    const results = await Promise.all(
      Array.from({ length: 20 }, () => completeLesson(lessons[0].id, "<h1>hi</h1>")),
    );
    const fresh = results.filter((r) => r.status === "saved" && !r.alreadyCompleted);
    expect(fresh).toHaveLength(1);
    expect(results.every((r) => r.status === "saved")).toBe(true);

    const p = await profile();
    expect(p.total_xp).toBe(lessons[0].xp);
    expect(await completions()).toBe(1);
    // Exactly the coins the one fresh result reported.
    const reward = fresh[0].status === "saved" ? fresh[0].coins.total : -1;
    expect(p.coins).toBe(reward);
  });

  it("gives nothing for re-running a finished lesson", async () => {
    await completeLesson(lessons[0].id, "x");
    const before = await profile();
    for (let i = 0; i < 5; i++) {
      const r = await completeLesson(lessons[0].id, "x");
      expect(r).toMatchObject({ status: "saved", alreadyCompleted: true, xpAwarded: 0 });
    }
    expect(await profile()).toEqual(before);
  });

  it("refuses a lesson whose previous lesson isn't done", async () => {
    const r = await completeLesson(lessons[2].id, "x");
    expect(r.status).toBe("error");
    expect((await profile()).total_xp).toBe(0);
    expect(await completions()).toBe(0);
  });

  it("refuses unknown lesson ids", async () => {
    expect((await completeLesson("not-a-lesson", "x")).status).toBe("error");
    // @ts-expect-error a hand-made request can send anything
    expect((await completeLesson({ id: 1 }, "x")).status).toBe("error");
  });

  it("adds up exactly over the whole course, spamming every lesson", async () => {
    let expectedXp = 0;
    let reportedCoins = 0;
    let levelUps = 0;
    for (const lesson of lessons) {
      const results = await Promise.all(
        Array.from({ length: 5 }, () => completeLesson(lesson.id, "code")),
      );
      const fresh = results.filter((r) => r.status === "saved" && !r.alreadyCompleted);
      expect(fresh, lesson.id).toHaveLength(1);
      const r = fresh[0];
      if (r.status !== "saved") throw new Error("unreachable");
      expectedXp += lesson.xp;
      reportedCoins += r.coins.total;
      if (r.leveledUp) levelUps += 1;
      // What the client is told matches the database.
      const p = await profile();
      expect(r.totalXp, lesson.id).toBe(p.total_xp);
      expect(r.coinBalance, lesson.id).toBe(p.coins);
      expect(r.level, lesson.id).toBe(levelFromXp(p.total_xp));
    }
    const p = await profile();
    expect(p.total_xp).toBe(expectedXp);
    expect(p.coins).toBe(reportedCoins);
    expect(await completions()).toBe(lessons.length);
    expect(levelUps).toBe(levelFromXp(expectedXp) - 1);
    expect(p.current_streak).toBe(1);
  });
});

describe("shop under spam clicks", () => {
  // The cheapest item that costs coins.
  const item = COSMETICS.filter((c) => priceOf(c) > 0).sort((a, b) => a.level - b.level)[0];

  async function setXpAndCoins(xp: number, coins: number) {
    await db.query("update public.profiles set total_xp = $2, coins = $3 where id = $1", [
      userId,
      xp,
      coins,
    ]);
  }
  function form(fields: Record<string, string>) {
    const f = new FormData();
    for (const [k, v] of Object.entries(fields)) f.set(k, v);
    return f;
  }
  async function purchases() {
    const { rows } = await db.query<{ n: number; spent: number }>(
      "select count(*)::int as n, coalesce(sum(price), 0)::int as spent from public.cosmetic_purchases where user_id = $1",
      [userId],
    );
    return rows[0];
  }

  it("charges once when Buy is spammed", async () => {
    await setXpAndCoins(totalXpForLevel(item.level), 1000);
    const results = await Promise.all(
      Array.from({ length: 10 }, () => buyCosmetic(form({ itemId: item.id }))),
    );
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(await purchases()).toEqual({ n: 1, spent: priceOf(item) });
    expect((await profile()).coins).toBe(1000 - priceOf(item));
  });

  it("never lets the balance go negative when spamming with just enough coins", async () => {
    const affordable = COSMETICS.filter((c) => priceOf(c) > 0 && c.level <= 8);
    await setXpAndCoins(totalXpForLevel(8), priceOf(item));
    await Promise.all(affordable.map((c) => buyCosmetic(form({ itemId: c.id }))));
    const p = await profile();
    expect(p.coins).toBeGreaterThanOrEqual(0);
    expect(p.coins).toBe(priceOf(item) - (await purchases()).spent);
  });

  it("can't buy an item above the learner's level", async () => {
    await setXpAndCoins(0, 10_000);
    const r = await buyCosmetic(form({ itemId: item.id }));
    expect(r).toEqual({ ok: false, reason: "locked" });
    expect((await profile()).coins).toBe(10_000);
  });

  it("can't equip an item that isn't bought or unlocked", async () => {
    await setXpAndCoins(0, 0);
    expect((await equipCosmetic(form({ slot: item.slot, itemId: item.id }))).ok).toBe(false);
    await setXpAndCoins(totalXpForLevel(item.level), 0);
    expect(await equipCosmetic(form({ slot: item.slot, itemId: item.id }))).toEqual({
      ok: false,
      reason: "notOwned",
    });
  });
});

// ---------------------------------------------------------------------------------------------
// A tiny stand-in for the supabase-js query builder, translating the calls the actions make
// into SQL on PGlite. Each awaited call is its own statement, like separate HTTP requests.
// ---------------------------------------------------------------------------------------------

type Result = { data: unknown; error: { code?: string; message: string } | null };

function fakeSupabase(pg: PGlite) {
  async function run(
    sql: string,
    params: unknown[],
  ): Promise<{ rows: Record<string, unknown>[] } | Result> {
    try {
      // Dates come back as "YYYY-MM-DD" strings, like they do from Supabase.
      return await pg.query<Record<string, unknown>>(sql, params, {
        parsers: { 1082: (v: string) => v },
      });
    } catch (e) {
      const err = e as { code?: string; message: string };
      return { data: null, error: { code: err.code, message: err.message } };
    }
  }

  function from(table: string) {
    let mode: "select" | "insert" | "update" | "upsert" = "select";
    let columns = "*";
    let values: Record<string, unknown> = {};
    let conflict = "";
    let one: "single" | "maybe" | null = null;
    const where: { col: string; op: "eq" | "in"; val: unknown }[] = [];

    const builder = {
      select(cols = "*") {
        columns = cols;
        return builder;
      },
      insert(row: Record<string, unknown>) {
        mode = "insert";
        values = row;
        return builder;
      },
      update(row: Record<string, unknown>) {
        mode = "update";
        values = row;
        return builder;
      },
      upsert(row: Record<string, unknown>, opts: { onConflict: string }) {
        mode = "upsert";
        values = row;
        conflict = opts.onConflict;
        return builder;
      },
      eq(col: string, val: unknown) {
        where.push({ col, op: "eq", val });
        return builder;
      },
      in(col: string, val: unknown[]) {
        where.push({ col, op: "in", val });
        return builder;
      },
      single() {
        one = "single";
        return builder;
      },
      maybeSingle() {
        one = "maybe";
        return builder;
      },
      then<T>(resolve: (r: Result) => T, reject?: (e: unknown) => T) {
        return exec().then(resolve, reject);
      },
    };

    async function exec(): Promise<Result> {
      const params: unknown[] = [];
      const p = (v: unknown) => {
        params.push(v !== null && typeof v === "object" ? JSON.stringify(v) : v);
        return `$${params.length}`;
      };
      const whereSql = () =>
        where.length
          ? " where " +
            where
              .map((w) =>
                w.op === "eq"
                  ? `${w.col} = ${p(w.val)}`
                  : `${w.col}::text = any(string_to_array(${p((w.val as unknown[]).join(","))}, ','))`,
              )
              .join(" and ")
          : "";
      const t = `public.${table}`;
      let sql: string;
      const cols = Object.keys(values);
      if (mode === "select") sql = `select ${columns} from ${t}${whereSql()}`;
      else if (mode === "update")
        sql = `update ${t} set ${cols.map((c) => `${c} = ${p(values[c])}`).join(", ")}${whereSql()}`;
      else {
        sql = `insert into ${t} (${cols.join(",")}) values (${cols.map((c) => p(values[c])).join(",")})`;
        if (mode === "upsert") {
          const upd = cols.filter((c) => !conflict.split(",").includes(c));
          sql += ` on conflict (${conflict}) do update set ${upd.map((c) => `${c} = excluded.${c}`).join(", ")}`;
        }
      }
      const res = await run(sql, params);
      if ("error" in res) return res;
      const rows = res.rows;
      if (one === "single") {
        return rows.length === 1
          ? { data: rows[0], error: null }
          : { data: null, error: { code: "PGRST116", message: "not one row" } };
      }
      if (one === "maybe") return { data: rows[0] ?? null, error: null };
      return { data: mode === "select" ? rows : null, error: null };
    }

    return builder;
  }

  async function rpc(name: string, args: Record<string, unknown>): Promise<Result> {
    const keys = Object.keys(args);
    const res = await run(
      `select public.${name}(${keys.map((k, i) => `${k} => $${i + 1}`).join(", ")}) as v`,
      keys.map((k) => args[k]),
    );
    if ("error" in res) return res;
    return { data: res.rows[0].v, error: null };
  }

  return { from, rpc };
}

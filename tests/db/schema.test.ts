import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createTestDatabase, signUp } from "./supabase-stub";

// Runs the real migration in an in-memory Postgres and checks the security rules.
let db: PGlite;
let alice: string;
let bob: string;

beforeAll(async () => {
  db = await createTestDatabase();
  alice = await signUp(db, "alice@example.com", {
    display_name: "Alice",
    locale: "ka",
    timezone: "Asia/Tbilisi",
  });
  bob = await signUp(db, "bob@example.com", { timezone: "Not/AZone" });
}, 30_000);

describe("sign-up trigger", () => {
  it("creates a profile from the sign-up form", async () => {
    const { rows } = await db.query("select * from profiles where id = $1", [alice]);
    expect(rows[0]).toMatchObject({
      display_name: "Alice",
      locale: "ka",
      timezone: "Asia/Tbilisi",
      total_xp: 0,
      current_streak: 0,
      daily_goal_xp: 20,
    });
  });

  it("falls back to safe defaults for missing or invalid values", async () => {
    const { rows } = await db.query("select * from profiles where id = $1", [bob]);
    expect(rows[0]).toMatchObject({ display_name: "bob", locale: "en", timezone: "UTC" });
  });

  it("uses the name Google sends for Google sign-ups", async () => {
    const id = await signUp(db, "carol@example.com", { full_name: "Carol Gray", name: "Carol" });
    const { rows } = await db.query("select display_name from profiles where id = $1", [id]);
    expect(rows[0]).toEqual({ display_name: "Carol Gray" });
  });
});

describe("row level security", () => {
  it("lets a user read only their own profile", async () => {
    const rows = await as(db, "authenticated", alice, async (tx) => {
      return (await tx.query<{ id: string }>("select id from profiles")).rows;
    });
    expect(rows.map((r) => r.id)).toEqual([alice]);
  });

  it("gives visitors who aren't signed in no access at all", async () => {
    await expect(as(db, "anon", null, (tx) => tx.query("select * from profiles"))).rejects.toThrow(
      /permission denied/,
    );
  });

  it("lets a user change their settings", async () => {
    await as(db, "authenticated", alice, (tx) =>
      tx.query("update profiles set display_name = 'Ali', daily_goal_xp = 50 where id = $1", [
        alice,
      ]),
    );
    const { rows } = await db.query(
      "select display_name, daily_goal_xp from profiles where id = $1",
      [alice],
    );
    expect(rows[0]).toEqual({ display_name: "Ali", daily_goal_xp: 50 });
  });

  it("does NOT let a user give themselves XP", async () => {
    await expect(
      as(db, "authenticated", alice, (tx) =>
        tx.query("update profiles set total_xp = 99999 where id = $1", [alice]),
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("does NOT let a user change someone else's profile", async () => {
    await as(db, "authenticated", alice, (tx) =>
      tx.query("update profiles set display_name = 'hacked' where id = $1", [bob]),
    );
    const { rows } = await db.query("select display_name from profiles where id = $1", [bob]);
    expect(rows[0]).toEqual({ display_name: "bob" }); // RLS silently matched 0 rows
  });

  it("does NOT let a user mark lessons as completed", async () => {
    await expect(
      as(db, "authenticated", alice, (tx) =>
        tx.query(
          "insert into lesson_completions (user_id, lesson_id, xp_earned) values ($1, 'html-01-first-page', 10)",
          [alice],
        ),
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("lets the server (service role) record completions — but only once per lesson", async () => {
    const insert = (tx: Parameters<Parameters<typeof as>[3]>[0]) =>
      tx.query(
        "insert into lesson_completions (user_id, lesson_id, xp_earned) values ($1, 'html-01-first-page', 10)",
        [alice],
      );
    await as(db, "service_role", null, insert);
    await expect(as(db, "service_role", null, insert)).rejects.toThrow(/duplicate key/);
  });

  it("lets a user read their own completions but not other people's", async () => {
    const mine = await as(db, "authenticated", alice, async (tx) => {
      return (await tx.query("select lesson_id from lesson_completions")).rows;
    });
    const bobs = await as(db, "authenticated", bob, async (tx) => {
      return (await tx.query("select lesson_id from lesson_completions")).rows;
    });
    expect(mine).toEqual([{ lesson_id: "html-01-first-page" }]);
    expect(bobs).toEqual([]);
  });
});

describe("constraints", () => {
  it("accepts every supported language", async () => {
    for (const locale of ["en", "es", "ru", "ka"]) {
      await db.query("update profiles set locale = $2 where id = $1", [alice, locale]);
    }
    await db.query("update profiles set locale = 'ka' where id = $1", [alice]);
  });

  it("rejects invalid settings", async () => {
    await expect(
      db.query("update profiles set daily_goal_xp = 7 where id = $1", [alice]),
    ).rejects.toThrow(/check constraint/);
    await expect(
      db.query("update profiles set locale = 'fr' where id = $1", [alice]),
    ).rejects.toThrow(/check constraint/);
  });

  it("deletes a user's data when the account is deleted", async () => {
    const temp = await signUp(db, "temp@example.com");
    await db.query("delete from auth.users where id = $1", [temp]);
    const { rows } = await db.query("select 1 from profiles where id = $1", [temp]);
    expect(rows).toEqual([]);
  });
});

describe("coins", () => {
  it("starts new learners at 0 coins", async () => {
    const { rows } = await db.query("select coins from profiles where id = $1", [bob]);
    expect(rows[0]).toEqual({ coins: 0 });
  });

  it("does NOT let a user give themselves coins", async () => {
    await expect(
      as(db, "authenticated", alice, (tx) =>
        tx.query("update profiles set coins = 99999 where id = $1", [alice]),
      ),
    ).rejects.toThrow(/permission denied/);
    await expect(
      as(db, "authenticated", alice, (tx) =>
        tx.query("select public.award_coins($1, 1000)", [alice]),
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("does NOT let a user record a purchase or call the shop function", async () => {
    await expect(
      as(db, "authenticated", alice, (tx) =>
        tx.query(
          "insert into cosmetic_purchases (user_id, item_id, price) values ($1, 'hat-crown', 0)",
          [alice],
        ),
      ),
    ).rejects.toThrow(/permission denied/);
    await expect(
      as(db, "authenticated", alice, (tx) =>
        tx.query("select public.purchase_cosmetic($1, 'hat-crown', 0)", [alice]),
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("lets the server award coins atomically", async () => {
    const { rows } = await as(db, "service_role", null, (tx) =>
      tx.query<{ balance: number }>("select public.award_coins($1, 30) as balance", [alice]),
    );
    expect(rows[0].balance).toBe(30);
  });

  it("charges for a purchase and records it", async () => {
    const { rows } = await as(db, "service_role", null, (tx) =>
      tx.query<{ balance: number }>(
        "select public.purchase_cosmetic($1, 'hat-party', 15) as balance",
        [alice],
      ),
    );
    expect(rows[0].balance).toBe(15);
    const mine = await as(db, "authenticated", alice, async (tx) => {
      return (await tx.query("select item_id, price from cosmetic_purchases")).rows;
    });
    expect(mine).toEqual([{ item_id: "hat-party", price: 15 }]);
    const bobs = await as(db, "authenticated", bob, async (tx) => {
      return (await tx.query("select item_id from cosmetic_purchases")).rows;
    });
    expect(bobs).toEqual([]);
  });

  it("refuses a purchase without enough coins, and changes nothing", async () => {
    await expect(
      as(db, "service_role", null, (tx) =>
        tx.query("select public.purchase_cosmetic($1, 'hat-crown', 45)", [alice]),
      ),
    ).rejects.toThrow(/not_enough_coins/);
    const { rows } = await db.query("select coins from profiles where id = $1", [alice]);
    expect(rows[0]).toEqual({ coins: 15 });
  });

  it("refuses buying the same item twice, and refunds the attempt", async () => {
    await expect(
      as(db, "service_role", null, (tx) =>
        tx.query("select public.purchase_cosmetic($1, 'hat-party', 15)", [alice]),
      ),
    ).rejects.toThrow(/already_owned/);
    const { rows } = await db.query("select coins from profiles where id = $1", [alice]);
    expect(rows[0]).toEqual({ coins: 15 });
  });
});

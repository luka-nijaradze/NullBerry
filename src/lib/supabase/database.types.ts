/*
 * TypeScript types for our database tables, matching supabase/migrations.
 * Insert/Update describe what the TABLE accepts. Who may actually write is decided by the
 * database grants + RLS: signed-in users can only change their own settings, while XP,
 * streaks, completions and cosmetics are written by the server (service role).
 * In a bigger project you'd generate this with `npx supabase gen types typescript`;
 * it's written by hand here so the project builds without the Supabase CLI.
 */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          locale: "en" | "es" | "ru" | "ka";
          timezone: string;
          daily_goal_xp: number;
          total_xp: number;
          current_streak: number;
          longest_streak: number;
          last_active_date: string | null;
          created_at: string;
          /** Equipped cosmetics by slot; validated by resolveLoadout() before use. */
          cosmetics: Record<string, unknown>;
        };
        Insert: never; // created by the sign-up trigger only
        Update: Partial<Omit<Database["public"]["Tables"]["profiles"]["Row"], "id" | "created_at">>;
        Relationships: [];
      };
      lesson_completions: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          xp_earned: number;
          code: string;
          completed_at: string;
        };
        Insert: { user_id: string; lesson_id: string; xp_earned: number; code?: string };
        Update: never;
        Relationships: [];
      };
      daily_activity: {
        Row: { user_id: string; activity_date: string; xp_earned: number };
        Insert: { user_id: string; activity_date: string; xp_earned: number };
        Update: { xp_earned?: number };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

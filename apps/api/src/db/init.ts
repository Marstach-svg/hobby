import { sql } from "./client";

// マイグレーションツールを使わずに、起動時に冪等なスキーマ作成を行う。
// docker compose up だけでテーブルが用意される状態にするのが目的。
export async function migrate() {
  await sql`
    DO $$ BEGIN
      CREATE TYPE book_status AS ENUM ('want', 'reading', 'done');
    EXCEPTION WHEN duplicate_object THEN null; END $$;
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS books (
      id          serial PRIMARY KEY,
      title       text NOT NULL,
      author      text,
      status      book_status NOT NULL DEFAULT 'want',
      rating      integer,
      notes       text,
      started_at  timestamptz,
      finished_at timestamptz,
      created_at  timestamptz NOT NULL DEFAULT now()
    );
  `;

  console.log("[db] schema ready");
}

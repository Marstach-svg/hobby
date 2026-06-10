import { Hono } from "hono";
import { desc, eq } from "drizzle-orm";
import { db } from "../db/client";
import { books as booksTable, type NewBook } from "../db/schema";

export const booksRoute = new Hono();

const STATUSES = ["want", "reading", "done"] as const;
type Status = (typeof STATUSES)[number];

function isStatus(v: unknown): v is Status {
  return typeof v === "string" && (STATUSES as readonly string[]).includes(v);
}

// 一覧
booksRoute.get("/", async (c) => {
  const rows = await db.select().from(booksTable).orderBy(desc(booksTable.createdAt));
  return c.json(rows);
});

// 1件取得
booksRoute.get("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ error: "invalid id" }, 400);
  const [row] = await db.select().from(booksTable).where(eq(booksTable.id, id));
  if (!row) return c.json({ error: "not found" }, 404);
  return c.json(row);
});

// 追加
booksRoute.post("/", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body.title !== "string" || body.title.trim() === "") {
    return c.json({ error: "title is required" }, 400);
  }

  const values: NewBook = {
    title: body.title.trim(),
    author: typeof body.author === "string" && body.author.trim() !== "" ? body.author.trim() : null,
    status: isStatus(body.status) ? body.status : "want",
    rating: Number.isInteger(body.rating) ? body.rating : null,
    notes: typeof body.notes === "string" && body.notes.trim() !== "" ? body.notes.trim() : null,
  };

  // ステータスに応じて日付を補完
  if (values.status === "reading") values.startedAt = new Date();
  if (values.status === "done") values.finishedAt = new Date();

  const [row] = await db.insert(booksTable).values(values).returning();
  return c.json(row, 201);
});

// 更新（部分更新）
booksRoute.patch("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ error: "invalid id" }, 400);

  const body = await c.req.json().catch(() => null);
  if (!body) return c.json({ error: "invalid body" }, 400);

  const patch: Partial<NewBook> = {};
  if (typeof body.title === "string" && body.title.trim() !== "") patch.title = body.title.trim();
  if ("author" in body) patch.author = body.author ? String(body.author).trim() : null;
  if ("notes" in body) patch.notes = body.notes ? String(body.notes).trim() : null;
  if ("rating" in body) patch.rating = Number.isInteger(body.rating) ? body.rating : null;

  if (isStatus(body.status)) {
    patch.status = body.status;
    if (body.status === "reading") patch.startedAt = new Date();
    if (body.status === "done") patch.finishedAt = new Date();
  }

  if (Object.keys(patch).length === 0) return c.json({ error: "nothing to update" }, 400);

  const [row] = await db
    .update(booksTable)
    .set(patch)
    .where(eq(booksTable.id, id))
    .returning();

  if (!row) return c.json({ error: "not found" }, 404);
  return c.json(row);
});

// 削除
booksRoute.delete("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ error: "invalid id" }, 400);
  const [row] = await db.delete(booksTable).where(eq(booksTable.id, id)).returning();
  if (!row) return c.json({ error: "not found" }, 404);
  return c.json({ ok: true });
});

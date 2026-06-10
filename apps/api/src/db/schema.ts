import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";

// 本のステータス: 読みたい / 読書中 / 読了
export const bookStatus = pgEnum("book_status", ["want", "reading", "done"]);

export const books = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author"),
  status: bookStatus("status").notNull().default("want"),
  rating: integer("rating"), // 1〜5
  notes: text("notes"),
  startedAt: timestamp("started_at", { withTimezone: true }),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;

export type BookStatus = "want" | "reading" | "done";

export type Book = {
  id: number;
  title: string;
  author: string | null;
  status: BookStatus;
  rating: number | null;
  notes: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
};

export const STATUS_LABEL: Record<BookStatus, string> = {
  want: "読みたい",
  reading: "読書中",
  done: "読了",
};

export const STATUS_ORDER: BookStatus[] = ["reading", "want", "done"];

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787";

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  API_URL,
  STATUS_LABEL,
  STATUS_ORDER,
  type Book,
  type BookStatus,
} from "./types";

export default function Home() {
  const [started, setStarted] = useState(false);

  return (
    <main className="relative min-h-screen w-full overflow-hidden">
      {/* 背景画像（左にマリオが見える） */}
      <div
        className="fixed inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: "url(/hobby_display.png)" }}
      />
      {/* 右側だけを少し暗くして、左のマリオは見せたまま右の文字を読みやすく */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-r from-black/0 via-black/10 to-black/60" />

      {/* UI は常に中央右側に配置 */}
      <div className="relative z-10 flex min-h-screen items-center justify-end px-4 sm:px-8 lg:pr-[13%]">
        <div className="w-full max-w-md">
          {started ? (
            <ReadingApp onBack={() => setStarted(false)} />
          ) : (
            <StartScreen onStart={() => setStarted(true)} />
          )}
        </div>
      </div>
    </main>
  );
}

function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex translate-y-16 justify-center">
      <button
        onClick={onStart}
        className="rounded-full bg-amber-400 px-20 py-6 text-2xl font-bold text-amber-950 shadow-xl transition hover:scale-105 hover:bg-amber-300 active:scale-100"
      >
        はじめる
      </button>
    </div>
  );
}

function ReadingApp({ onBack }: { onBack: () => void }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [status, setStatus] = useState<BookStatus>("want");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    try {
      setError(null);
      const res = await fetch(`${API_URL}/api/books`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setBooks(await res.json());
    } catch {
      setError("API に接続できませんでした。バックエンドが起動しているか確認してください。");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addBook(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/books`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, author, status }),
      });
      if (!res.ok) throw new Error();
      setTitle("");
      setAuthor("");
      setStatus("want");
      await load();
    } catch {
      setError("追加に失敗しました。");
    } finally {
      setSubmitting(false);
    }
  }

  async function updateBook(id: number, patch: Partial<Book>) {
    await fetch(`${API_URL}/api/books/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    await load();
  }

  async function removeBook(id: number) {
    await fetch(`${API_URL}/api/books/${id}`, { method: "DELETE" });
    await load();
  }

  const grouped = useMemo(() => {
    const map: Record<BookStatus, Book[]> = { reading: [], want: [], done: [] };
    for (const b of books) map[b.status].push(b);
    return map;
  }, [books]);

  return (
    <div className="flex max-h-[90vh] min-h-[60vh] flex-col gap-5 rounded-2xl border border-white/10 bg-black/45 p-7 backdrop-blur-md">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold drop-shadow">読書記録</h1>
        <button
          onClick={onBack}
          className="rounded-md px-2 py-1 text-xs text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          ← 戻る
        </button>
      </header>

      {/* 入力画面 */}
      <form onSubmit={addBook} className="flex flex-col gap-2">
        <input
          className="rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm outline-none placeholder:text-white/40 focus:border-amber-300/60"
          placeholder="タイトル（必須）"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm outline-none placeholder:text-white/40 focus:border-amber-300/60"
          placeholder="著者"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <div className="flex items-center gap-2">
          <select
            className="rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm outline-none [&>option]:text-black"
            value={status}
            onChange={(e) => setStatus(e.target.value as BookStatus)}
          >
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="ml-auto rounded-lg bg-amber-400 px-5 py-2 text-sm font-semibold text-amber-950 transition hover:bg-amber-300 disabled:opacity-40"
          >
            追加する
          </button>
        </div>
      </form>

      {error && (
        <p className="rounded-lg bg-red-900/60 px-3 py-2 text-sm text-red-100">
          {error}
        </p>
      )}

      {/* 一覧画面 */}
      <div className="-mr-2 flex flex-col gap-4 overflow-y-auto pr-2">
        {loading ? (
          <p className="text-center text-white/70">読み込み中…</p>
        ) : (
          STATUS_ORDER.map((s) => (
            <section key={s}>
              <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold drop-shadow">
                {STATUS_LABEL[s]}
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">
                  {grouped[s].length}
                </span>
              </h2>
              <div className="flex flex-col gap-2">
                {grouped[s].length === 0 && (
                  <p className="text-xs text-white/40">まだありません</p>
                )}
                {grouped[s].map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onUpdate={updateBook}
                    onRemove={removeBook}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}

function BookCard({
  book,
  onUpdate,
  onRemove,
}: {
  book: Book;
  onUpdate: (id: number, patch: Partial<Book>) => void;
  onRemove: (id: number) => void;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/40 p-3 transition hover:bg-black/55">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{book.title}</p>
          {book.author && (
            <p className="truncate text-xs text-white/60">{book.author}</p>
          )}
        </div>
        <button
          onClick={() => onRemove(book.id)}
          className="shrink-0 rounded-md px-2 py-1 text-xs text-white/50 transition hover:bg-red-500/20 hover:text-red-200"
          aria-label="削除"
        >
          ✕
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select
          className="rounded-md border border-white/15 bg-white/10 px-2 py-1 text-xs outline-none [&>option]:text-black"
          value={book.status}
          onChange={(e) =>
            onUpdate(book.id, { status: e.target.value as BookStatus })
          }
        >
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>

        {/* 星評価 */}
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() =>
                onUpdate(book.id, { rating: book.rating === n ? null : n })
              }
              className={`text-base leading-none transition ${
                (book.rating ?? 0) >= n
                  ? "text-amber-300"
                  : "text-white/25 hover:text-white/50"
              }`}
              aria-label={`${n}つ星`}
            >
              ★
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

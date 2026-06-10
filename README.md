# 📚 読書記録 (hobby)

読んだ本・読みたい本を管理する、おうち読書ログアプリ。
背景は `hobby_display.png`（本を読むマリオの部屋）をテーマにしています。

## 技術スタック

| 層 | 技術 |
| --- | --- |
| フロント | Next.js 15 (App Router) + Tailwind CSS v4 |
| バックエンド | Hono + Drizzle ORM |
| DB | PostgreSQL 16 |
| 言語 | TypeScript |
| 実行 | Docker Compose |

モノレポ構成（pnpm workspace）:

```
hobby/
├─ apps/
│  ├─ api/   # Hono バックエンド (:8787)
│  └─ web/   # Next.js フロント (:3000)
├─ docker-compose.yml
└─ Dockerfile  # 開発用の共有ベースイメージ
```

## 起動方法（Docker）

```bash
# 初回 / 依存変更時はビルドから
docker compose up --build

# 2回目以降
docker compose up
```

- フロント: http://localhost:3000
- API: http://localhost:8787
- DB: localhost:5432 (postgres/postgres, db=hobby)

テーブルは API 起動時に自動作成されます（`apps/api/src/db/init.ts`）。

停止・破棄:

```bash
docker compose down          # 停止
docker compose down -v       # DB データも削除
```

## API

| メソッド | パス | 説明 |
| --- | --- | --- |
| GET | `/api/books` | 一覧 |
| GET | `/api/books/:id` | 1件取得 |
| POST | `/api/books` | 追加 (`{ title, author?, status?, rating?, notes? }`) |
| PATCH | `/api/books/:id` | 部分更新 |
| DELETE | `/api/books/:id` | 削除 |

`status` は `want`（読みたい）/ `reading`（読書中）/ `done`（読了）。

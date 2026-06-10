# 開発用ベースイメージ: ワークスペース全体の依存をインストールする
FROM node:24-slim

# pnpm を有効化
RUN corepack enable

WORKDIR /app

# 依存解決に必要なマニフェストだけ先にコピー（レイヤキャッシュのため）
COPY pnpm-workspace.yaml package.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json

RUN pnpm install

# ソースをコピー（実行時は compose で bind mount して上書きされる）
COPY . .

EXPOSE 3000 8787

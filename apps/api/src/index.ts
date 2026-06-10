import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { migrate } from "./db/init";
import { booksRoute } from "./routes/books";

const app = new Hono();

app.use("*", logger());
app.use("*", cors());

app.get("/", (c) => c.json({ ok: true, service: "hobby-api" }));
app.get("/health", (c) => c.json({ status: "ok" }));

app.route("/api/books", booksRoute);

const port = Number(process.env.PORT ?? 8787);

async function main() {
  await migrate();
  serve({ fetch: app.fetch, port, hostname: "0.0.0.0" }, (info) => {
    console.log(`[api] listening on http://localhost:${info.port}`);
  });
}

main().catch((err) => {
  console.error("[api] failed to start", err);
  process.exit(1);
});

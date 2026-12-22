require("dotenv").config();

const path = require("path");
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const { detectMood } = require("./mood");

const app = express();
const PORT = process.env.PORT || 4000;
const databasePath = process.env.DB_PATH || path.join(__dirname, "memories.db");
const db = new sqlite3.Database(databasePath);

const allowedOrigins = (process.env.FRONTEND_URL || "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(express.json({ limit: "10mb" }));

app.use((req, res, next) => {
  const requestOrigin = req.headers.origin;
  if (
    allowedOrigins.includes("*") ||
    !requestOrigin ||
    allowedOrigins.includes(requestOrigin)
  ) {
    res.setHeader(
      "Access-Control-Allow-Origin",
      allowedOrigins.includes("*") ? "*" : requestOrigin || "*"
    );
  }
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

function initializeDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(
        `CREATE TABLE IF NOT EXISTS memories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT,
          text TEXT NOT NULL,
          tags TEXT DEFAULT '',
          mood TEXT,
          image TEXT,
          created_at TEXT NOT NULL,
          sealed_until TEXT,
          favorite INTEGER DEFAULT 0
        )`,
        (createError) => {
          if (createError) return reject(createError);

          db.all("PRAGMA table_info(memories)", [], (pragmaError, columns) => {
            if (pragmaError) return reject(pragmaError);
            const existing = new Set(columns.map((column) => column.name));
            const migrations = [];

            if (!existing.has("sealed_until")) {
              migrations.push(
                "ALTER TABLE memories ADD COLUMN sealed_until TEXT"
              );
            }
            if (!existing.has("favorite")) {
              migrations.push(
                "ALTER TABLE memories ADD COLUMN favorite INTEGER DEFAULT 0"
              );
            }

            let index = 0;
            const runNextMigration = () => {
              if (index >= migrations.length) return resolve();
              const sql = migrations[index++];
              db.run(sql, (migrationError) => {
                if (migrationError) return reject(migrationError);
                runNextMigration();
              });
            };
            runNextMigration();
          });
        }
      );
    });
  });
}

app.get("/health", (_, res) => {
  res.json({ status: "ok", service: "ai-memory-keeper-api" });
});

app.get("/api/memories", (req, res) => {
  const search = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const sql = search
    ? `SELECT * FROM memories
       WHERE title LIKE ? OR text LIKE ? OR tags LIKE ?
       ORDER BY created_at DESC`
    : "SELECT * FROM memories ORDER BY created_at DESC";
  const params = search ? [`%${search}%`, `%${search}%`, `%${search}%`] : [];

  db.all(sql, params, (error, rows) => {
    if (error) {
      console.error("Read memories failed:", error);
      return res.status(500).json({ error: "Could not load memories." });
    }
    res.json(rows);
  });
});

app.post("/api/memories", async (req, res) => {
  const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
  const tags = typeof req.body.tags === "string" ? req.body.tags.trim() : "";
  const image = req.body.image || null;
  const sealedUntil = req.body.sealed_until || null;

  if (!text) {
    return res.status(400).json({ error: "Please write something before saving." });
  }
  if (text.length > 20000) {
    return res.status(400).json({ error: "Memory text must be 20,000 characters or fewer." });
  }
  if (
    image !== null &&
    (typeof image !== "string" ||
      !/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(image) ||
      image.length > 7 * 1024 * 1024)
  ) {
    return res.status(400).json({ error: "Photo must be a supported image smaller than 5 MB." });
  }
  if (
    sealedUntil !== null &&
    (typeof sealedUntil !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(sealedUntil))
  ) {
    return res.status(400).json({ error: "Please choose a valid lock-until date." });
  }

  let mood = "neutral 😐";
  try {
    mood = await detectMood(text);
  } catch (error) {
    console.warn("Mood detection failed:", error.message);
  }

  const title = text.length > 40 ? `${text.slice(0, 40)}…` : text;
  const createdAt = new Date().toISOString();

  db.run(
    `INSERT INTO memories (title, text, tags, mood, image, created_at, sealed_until)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [title, text, tags, mood, image, createdAt, sealedUntil],
    function (error) {
      if (error) {
        console.error("Save memory failed:", error);
        return res.status(500).json({ error: "The memory could not be saved. Please try again." });
      }
      return res.status(201).json({ id: this.lastID, message: "Memory saved." });
    }
  );
});

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "The request contains invalid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "The photo or memory is too large." });
  }
  console.error("Unexpected API error:", error);
  return res.status(500).json({ error: "An unexpected server error occurred." });
});

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Memory Keeper API listening on port ${PORT}`);
      console.log(`SQLite database: ${databasePath}`);
    });
  })
  .catch((error) => {
    console.error("Database initialization failed:", error);
    process.exit(1);
  });

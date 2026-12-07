require("dotenv").config();
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const app = express();
const db = new sqlite3.Database("./memories.db");

const PORT = process.env.PORT || 4000;
const ALLOWED_ORIGIN = process.env.FRONTEND_URL || "*";

app.use(express.json());
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

db.run(`
CREATE TABLE IF NOT EXISTS memories (
  id INTEGER PRIMARY KEY,
  title TEXT,
  text TEXT,
  tags TEXT,
  mood TEXT,
  image TEXT,
  created_at TEXT
)`);

function detectMood(text) {
  const t = text.toLowerCase();
  if (t.includes("happy")) return "happy 😊";
  if (t.includes("sad")) return "sad 😢";
  if (t.includes("angry")) return "angry 😡";
  return "neutral 😐";
}

app.get("/health", (_, res) => res.json({ status: "ok" }));

app.post("/api/memories", (req, res) => {
  const { text, tags } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ error: "text is required" });
  }
  const mood = detectMood(text);
  const title = text.slice(0, 40);

  db.run(
    `INSERT INTO memories (title, text, tags, mood, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [title, text, tags, mood, new Date().toISOString()],
    function (err) {
      if (err) return res.status(500).json({ error: "database error" });
      res.json({ id: this.lastID });
    }
  );
});

app.get("/api/memories", (_, res) => {
  db.all("SELECT * FROM memories ORDER BY created_at DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: "database error" });
    res.json(rows);
  });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

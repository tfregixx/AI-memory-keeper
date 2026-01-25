const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const app = express();
const db = new sqlite3.Database("./memories.db");

app.use(express.json());
app.use((_, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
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

app.post("/api/memories", (req, res) => {
  const { text, tags } = req.body;
  const mood = detectMood(text);
  const title = text.slice(0, 40);

  db.run(
    `INSERT INTO memories (title, text, tags, mood, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [title, text, tags, mood, new Date().toISOString()],
    function () {
      res.json({ id: this.lastID });
    }
  );
});

app.get("/api/memories", (_, res) => {
  db.all("SELECT * FROM memories ORDER BY created_at DESC", [], (_, rows) =>
    res.json(rows)
  );
});

app.listen(4000, () =>
  console.log("Server running on http://localhost:4000")
);

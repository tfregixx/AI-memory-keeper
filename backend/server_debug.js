// backend/server_debug.js
// Debug server: bypasses OpenAI, returns full error stack in responses for debugging.
// Use this only for local debugging.

require('dotenv').config();
const express = require('express');
const db = require('./db'); // must exist in backend folder

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Simple debug AI - no network calls. Returns short title & summary.
async function debugAI(text) {
  return {
    title: text ? text.split(' ').slice(0,5).join(' ').slice(0,40) : 'Untitled',
    summary: text ? (text.length > 120 ? text.slice(0,117) + '...' : text) : ''
  };
}

// POST - create memory (with full debug error responses)
app.post('/api/memories', async (req, res) => {
  try {
    const { text = '', tags = '' } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'text is required' });
    }

    // call debug AI (no external calls)
    const ai = await debugAI(text);
    const created_at = new Date().toISOString();

    const stmt = db.prepare('INSERT INTO memories (title, summary, text, tags, created_at) VALUES (?, ?, ?, ?, ?)');
    stmt.run(ai.title, ai.summary, text, tags, created_at, function(err) {
      if (err) {
        console.error('DB INSERT ERROR:', err);
        return res.status(500).json({ error: 'DB INSERT ERROR', message: err.message, stack: err.stack });
      }
      res.json({ id: this.lastID, title: ai.title, summary: ai.summary, text, tags, created_at });
    });
    stmt.finalize();
  } catch (err) {
    console.error('POST /api/memories ERROR:', err);
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// GET list (simple)
app.get('/api/memories', (req, res) => {
  const q = req.query.q ? `%${req.query.q}%` : null;
  let sql = 'SELECT * FROM memories';
  const params = [];
  if (q) {
    sql += ' WHERE title LIKE ? OR summary LIKE ? OR text LIKE ?';
    params.push(q, q, q);
  }
  sql += ' ORDER BY favorite DESC, created_at DESC';
  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error('DB SELECT ERROR:', err);
      return res.status(500).json({ error: 'DB SELECT ERROR', message: err.message, stack: err.stack });
    }
    res.json(rows);
  });
});

// Other endpoints - minimal debug versions
app.put('/api/memories/:id/favorite', (req, res) => {
  const id = req.params.id;
  db.run('UPDATE memories SET favorite = CASE favorite WHEN 1 THEN 0 ELSE 1 END WHERE id = ?', [id], function(err) {
    if (err) { console.error('FAV ERROR', err); return res.status(500).json({ error: err.message, stack: err.stack }); }
    res.json({ updated: this.changes });
  });
});

app.delete('/api/memories/:id', (req, res) => {
  db.run('DELETE FROM memories WHERE id = ?', [req.params.id], function(err) {
    if (err) { console.error('DELETE ERROR', err); return res.status(500).json({ error: err.message, stack: err.stack }); }
    res.json({ deleted: this.changes });
  });
});

app.listen(PORT, () => {
  console.log(`DEBUG server running on http://localhost:${PORT}`);
});

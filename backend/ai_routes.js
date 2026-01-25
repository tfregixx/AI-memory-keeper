// backend/ai_routes.js
// AI feature routes: rewrite, redact, recommend, weekly_summary
// Requires: node-fetch, db (sqlite), process.env.OPENAI_API_KEY, OPENAI_MODEL
const express = require('express');
const fetch = require('node-fetch');
const db = require('./db');

const router = express.Router();

const OPENAI_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';

if (!OPENAI_KEY) {
  console.warn('OPENAI_API_KEY not set — AI endpoints will fail without it.');
}

// helper to call OpenAI chat completions
async function callOpenAI(messages, max_tokens = 500, temperature = 0.6) {
  if (!OPENAI_KEY) throw new Error('OpenAI API key not configured');
  const body = { model: OPENAI_MODEL, messages, temperature, max_tokens };
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error('OpenAI error: ' + txt);
  }
  const j = await resp.json();
  return j.choices?.[0]?.message?.content ?? '';
}

/* -----------------------------
   POST /api/ai/rewrite
   body: { text: string, style: string } 
   style examples: "Make poetic", "Make formal", "Shorten", "Make concise"
   ----------------------------- */
router.post('/rewrite', async (req, res) => {
  try {
    const { text = '', style = 'Make concise and clearer' } = req.body;
    if (!text.trim()) return res.status(400).json({ error: 'text required' });

    const system = `You are a helpful editor. Rewrite the user's text according to the requested style. Output only the rewritten text (no extra commentary).`;
    const user = `Style: ${style}\n\nText:\n"""${text}"""`;

    const reply = await callOpenAI(
      [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      400,
      0.7
    );

    res.json({ rewritten: reply.trim() });
  } catch (err) {
    console.error('rewrite error', err);
    res.status(500).json({ error: err.message });
  }
});

/* -----------------------------
   POST /api/ai/redact
   body: { text: string }
   Returns: { redacted: string, summary: string }
   ----------------------------- */
router.post('/redact', async (req, res) => {
  try {
    const { text = '' } = req.body;
    if (!text.trim()) return res.status(400).json({ error: 'text required' });

    const system = `You are an assistant that removes or masks personally identifiable information (PII) from user text. Replace real PII such as names, phone numbers, emails, full addresses, passport/ID numbers, credit card numbers with [REDACTED] or safe placeholders. Keep the rest of the meaning intact. Return a JSON object with keys "redacted" and "explanation". The "explanation" should be a short list of what was removed. Output valid JSON only.`;

    const user = `Text:\n"""${text}"""`;

    const reply = await callOpenAI([
      { role: 'system', content: system },
      { role: 'user', content: user }
    ], 400, 0.1);

    // Try parse JSON
    try {
      const parsed = JSON.parse(reply);
      return res.json(parsed);
    } catch (e) {
      // fallback: provide best-effort text and explanation
      return res.json({ redacted: reply, explanation: 'Could not parse structured explanation from model.' });
    }
  } catch (err) {
    console.error('redact error', err);
    res.status(500).json({ error: err.message });
  }
});

/* -----------------------------
   POST /api/ai/recommend
   body: { limit?: number }
   Uses recent memories to propose writing prompts / suggestions.
   ----------------------------- */
router.post('/recommend', async (req, res) => {
  try {
    const limit = Number(req.body.limit) || 8;
    // fetch recent memories
    db.all('SELECT id, title, summary, text, tags, created_at FROM memories ORDER BY created_at DESC LIMIT ?', [limit], async (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      // build short context
      const ctx = rows.map(r => `- ${r.created_at ? r.created_at.split('T')[0] : ''} | ${r.title || ''} | ${r.tags || ''} | ${r.summary || r.text.slice(0,80)}`).join('\n');

      const system = `You are a creative diary assistant. Based on the user's recent memories (context), generate 6 personalized short writing prompts or suggestions for the user to write a new memory. Return a JSON array called "prompts" with 6 short strings. Example:
{"prompts":["Write about ...","Remember to ...", ...] }
Output only valid JSON.`;
      const user = `Recent memories:\n${ctx}\n\nProvide 6 concise, personal, and varied prompts (3-10 words each).`;
      const reply = await callOpenAI([{ role: 'system', content: system }, { role: 'user', content: user }], 300, 0.8);

      try {
        const parsed = JSON.parse(reply);
        return res.json(parsed);
      } catch (e) {
        // fallback: split by newlines
        const lines = reply.split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0,6);
        return res.json({ prompts: lines });
      }
    });
  } catch (err) {
    console.error('recommend error', err);
    res.status(500).json({ error: err.message });
  }
});

/* -----------------------------
   POST /api/ai/weekly_summary
   body: { days?: number }  // default 7
   Returns: { summary: string, highlights: [ ... ] }
   ----------------------------- */
router.post('/weekly_summary', async (req, res) => {
  try {
    const days = Number(req.body.days) || 7;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    db.all('SELECT id, title, summary, text, tags, created_at FROM memories WHERE created_at >= ? ORDER BY created_at ASC', [since], async (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      if (!rows || rows.length === 0) return res.json({ summary: 'No memories in this period.', highlights: [] });

      // Build a compact prompt with enumerated memory texts (limit length)
      const pieces = rows.map((r, i) => `${i+1}. ${r.created_at ? r.created_at.split('T')[0] : ''} — ${ (r.title || '').slice(0,60)} — ${ (r.text || r.summary || '').slice(0,200)}`);
      const prompt = `You are a thoughtful diary summarizer. Given the following recent memories (listed), produce:
1) A short paragraph "summary" (3-5 sentences) that captures themes and emotions.
2) A short "highlights" array of up to 6 bullet items listing notable events or patterns.
Return valid JSON like: {"summary":"...", "highlights":["...","..."]} Output only JSON.

Memories:
${pieces.join('\n\n')}
`;

      const reply = await callOpenAI([{ role: 'system', content: 'You output only JSON.' }, { role: 'user', content: prompt }], 600, 0.5);
      try {
        const parsed = JSON.parse(reply);
        return res.json(parsed);
      } catch (e) {
        // fallback: return raw text
        return res.json({ summary: reply, highlights: [] });
      }
    });
  } catch (err) {
    console.error('weekly_summary error', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

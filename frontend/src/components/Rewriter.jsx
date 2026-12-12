// frontend/src/components/Rewriter.jsx
import React, { useState } from 'react';
import { API_URL } from '../config';

/*
 Rewriter.jsx
 - Calls backend /api/ai/rewrite and /api/ai/redact (if available)
 - Falls back to local deterministic transforms when AI endpoint fails
 - Allows saving rewritten/redacted text back to DB via PUT
*/

export default function Rewriter({ memory, onSaved }) {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState('');

  async function safeFetchJson(url, body) {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      const message = `Server ${resp.status} ${resp.statusText}${txt ? ' — ' + txt : ''}`;
      const e = new Error(message);
      e.serverText = txt;
      throw e;
    }
    return resp.json();
  }

  // Local fallbacks
  function localMakePoetic(text) {
    if (!text) return '';
    const sentences = text.split(/([.?!]\s+)/).filter(Boolean);
    const poetic = sentences.map((s, i) => {
      const t = s.trim();
      if (!t) return s;
      if (i % 2 === 0) {
        return t + (/[.?!]$/.test(t) ? '' : '.') + ' It felt like a quiet amber memory drifting in the late light.';
      }
      return s;
    }).join(' ');
    return poetic.replace(/\s+/g, ' ').trim();
  }

  function localMakeFormal(text) {
    if (!text) return '';
    const contractions = {
      "I'm": "I am", "i'm": "I am",
      "don't": "do not", "Don't": "Do not",
      "can't": "cannot", "Can't": "Cannot",
      "won't": "will not", "it's": "it is",
      "i've": "I have", "I've": "I have",
      "isn't": "is not", "aren't": "are not", "you're": "you are",
    };
    let out = text;
    Object.keys(contractions).forEach(k => {
      const re = new RegExp(k.replace(/([.*+?^=!:${}()|\[\]\/\\])/g, '\\$1'), 'g');
      out = out.replace(re, contractions[k]);
    });
    out = out.replace(/(^\s*\w|[.?!]\s+\w)/g, s => s.toUpperCase());
    out = out.replace(/\b i \b/g, ' I ');
    out = out.trim();
    if (!/[.?!]$/.test(out)) out += '.';
    return out;
  }

  function localRedactPII(text) {
    if (!text) return '';
    let out = text;
    out = out.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[REDACTED EMAIL]');
    out = out.replace(/\b(\+?\d{1,3}[-.\s]?)?(\(?\d{2,4}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{3,4}\b/g, (m) => {
      if (m.replace(/\D/g,'').length <= 4) return m;
      return '[REDACTED PHONE]';
    });
    out = out.replace(/\b\d{12,19}\b/g, '[REDACTED]');
    out = out.replace(/\b\d{3}[- ]?\d{2}[- ]?\d{4}\b/g, '[REDACTED]');
    out = out.replace(/\b\d{1,5}\s+(?:[A-Za-z0-9]+(?:\s|\.|,)?\s?){1,4}(Street|St|Avenue|Ave|Road|Rd|Lane|Ln|Boulevard|Blvd|Drive|Dr)\b/gi, '[REDACTED ADDRESS]');
    out = out.replace(/\b(met|with|called|named)\s+([A-Z][a-z]{1,}\b)/g, (m,p1) => `${p1} [REDACTED NAME]`);
    return out;
  }

  async function callRewrite(style) {
    if (!memory || !memory.text) {
      alert('Open a memory first.');
      return;
    }
    setLoading(true);
    setErrorText('');
    setResult('');
    try {
      const data = await safeFetchJson(`${API_URL}/api/ai/rewrite`, { text: memory.text, style });
      const rewritten = data.rewritten || data.result || '';
      setResult(rewritten.trim());
    } catch (err) {
      console.error('rewrite error', err);
      setErrorText(err.message || String(err));
      let fallback = '';
      const t = memory.text;
      if (style.toLowerCase().includes('poetic')) fallback = localMakePoetic(t);
      else if (style.toLowerCase().includes('formal')) fallback = localMakeFormal(t);
      else fallback = t;
      setResult(fallback);
    } finally {
      setLoading(false);
    }
  }

  async function callRedact() {
    if (!memory || !memory.text) {
      alert('Open a memory first.');
      return;
    }
    setLoading(true);
    setErrorText('');
    setResult('');
    try {
      const data = await safeFetchJson(`${API_URL}/api/ai/redact`, { text: memory.text });
      const redacted = data.redacted || data.redact || '';
      if (redacted) setResult(redacted);
      else setResult(JSON.stringify(data, null, 2));
    } catch (err) {
      console.error('redact error', err);
      setErrorText(err.message || String(err));
      setResult(localRedactPII(memory.text));
    } finally {
      setLoading(false);
    }
  }

  async function saveBackToDB() {
    if (!memory) return alert('No memory open');
    if (!result) return alert('No result to save');
    try {
      setLoading(true);
      const resp = await fetch(`${API_URL}/api/memories/${memory.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: result, tags: memory.tags }),
      });
      if (!resp.ok) {
        const txt = await resp.text().catch(() => '');
        throw new Error('Save failed: ' + txt);
      }
      onSaved && onSaved();
      alert('Saved rewritten/redacted text to memory.');
    } catch (e) {
      console.error('save error', e);
      alert('Error saving: ' + (e.message || e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card" style={{ marginTop: 8 }}>
      <h2 style={{ margin: 0, fontSize: '1.17em' }}>Rewrite / Redact</h2>

      <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="button" onClick={() => callRewrite('Make poetic and slightly longer')} disabled={loading}>
          Make Poetic
        </button>

        <button className="button" onClick={() => callRewrite('Make short, concise, and formal')} disabled={loading}>
          Make Formal
        </button>

        <button className="button secondary" onClick={callRedact} disabled={loading}>
          Redact PII
        </button>

        <div style={{ marginLeft: 'auto', alignSelf: 'center' }}>
          {loading ? <span className="small">Working...</span> : null}
        </div>
      </div>

      {errorText ? (
        <div style={{ marginTop: 10, padding: 8, background: '#fff4f0', borderRadius: 6, border: '1px solid #f2c5b5', color: '#6b2b1b' }}>
          <strong>AI error:</strong> {errorText}
          <div className="small" style={{ marginTop: 6 }}>Falling back to local transform so you still get a result.</div>
        </div>
      ) : null}

      <div style={{ marginTop: 10 }}>
        <textarea readOnly aria-label="Rewrite or redaction result" value={result} className="input" rows={8} placeholder="Result will appear here..." />
      </div>

      <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
        <button
          className="button"
          onClick={() => {
            navigator.clipboard?.writeText(result);
            alert('Copied to clipboard');
          }}
          disabled={!result}
        >
          Copy
        </button>

        <button className="button" onClick={saveBackToDB} disabled={!result || loading}>
          Save result to memory
        </button>

        <button className="button secondary" onClick={() => { setResult(''); setErrorText(''); }} disabled={loading}>
          Clear
        </button>
      </div>
    </div>
  );
}

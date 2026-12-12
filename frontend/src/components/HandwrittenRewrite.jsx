import React, { useState } from "react";
import { API_URL } from "../config";

export default function HandwrittenRewrite({ text = "", onDone }) {
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  async function generate() {
    setError(''); setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/rewrite`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Rewrite failed');
      setOutput(data.rewritten || '');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error');
    } finally { setLoading(false); }
  }

  return (
    <div style={{ borderTop: '1px dashed rgba(120,90,60,0.08)', paddingTop: 12 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <h2 style={{ fontSize: '1.17em', margin: 0 }}>AI Handwritten Rewrite</h2>
        <div className="muted" style={{ marginLeft: 6 }}>Warm vintage tone</div>
        <div style={{ marginLeft: 'auto' }}>
          <button className="button" onClick={generate} disabled={loading}>{loading ? 'Generating...' : 'Generate'}</button>
        </div>
      </div>

      {error && <div style={{ color: '#8a2d2d', marginTop: 8 }}>{error}</div>}

      {output && (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontStyle: 'italic', color: 'var(--muted)', marginBottom: 6 }}>Preview</div>
          <div style={{ background: '#fffaf2', padding: 12, borderRadius: 8, border: '1px solid rgba(120,90,60,0.06)' }}>
            <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'Shadows Into Light, cursive', color: 'var(--brown)', fontSize: 18 }}>{output}</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="button" onClick={() => onDone && onDone(output)}>Accept</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

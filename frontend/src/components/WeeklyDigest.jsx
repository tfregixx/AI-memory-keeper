// WeeklyDigest.jsx
import React, { useState } from 'react';

export default function WeeklyDigest() {
  const [digest, setDigest] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchDigest() {
    setLoading(true);
    try {
      const resp = await fetch('/api/ai/weekly_summary', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ days: 7 })});
      const j = await resp.json();
      setDigest(j);
    } catch (e) {
      console.error(e);
      alert('Error fetching weekly digest');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <strong>Weekly Reflection</strong>
        <button className="button secondary" onClick={fetchDigest} disabled={loading}>{loading ? 'Generating...' : 'Generate'}</button>
      </div>

      {digest && (
        <div style={{marginTop:10}}>
          <div style={{fontWeight:700, marginBottom:6}}>Summary</div>
          <div style={{whiteSpace:'pre-wrap'}}>{digest.summary}</div>

          {digest.highlights && digest.highlights.length > 0 && (
            <>
              <div style={{fontWeight:700, marginTop:10}}>Highlights</div>
              <ul>
                {digest.highlights.map((h, i) => <li key={i}>{h}</li>)}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

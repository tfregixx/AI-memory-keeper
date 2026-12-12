// RecommenderPanel.jsx
import React, { useState } from 'react';
import { API_URL } from '../config';

export default function RecommenderPanel() {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchPrompts() {
    setLoading(true);
    try {
      const resp = await fetch(`${API_URL}/api/ai/recommend`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({limit: 8}) });
      const j = await resp.json();
      setPrompts(j.prompts || []);
    } catch (e) {
      console.error(e);
      alert('Error fetching prompts');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2 style={{ margin: 0, fontSize: '1.17em' }}>Writing Prompts</h2>
        <button className="button secondary" onClick={fetchPrompts} disabled={loading}>{loading ? 'Thinking...' : 'Suggest'}</button>
      </div>

      <div style={{marginTop:10}}>
        {prompts.length === 0 && <div className="small">No suggestions yet. Click <strong>Suggest</strong>.</div>}
        <ul style={{marginTop:8}}>
          {prompts.map((p,i) => (
            <li key={i} style={{marginBottom:8, display:'flex', gap:8, alignItems:'center'}}>
              <div style={{flex:1}}>"{p}"</div>
              <button className="button" onClick={() => { navigator.clipboard?.writeText(p); alert('Copied prompt'); }}>Copy</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

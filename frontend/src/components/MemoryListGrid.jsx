import React, { useEffect, useState } from "react";
import MemoryDetail from "./MemoryDetail";
import { API_URL } from "../config";

export default function MemoryListGrid() {
  const [memories, setMemories] = useState([]);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchList(searchTerm = q) {
    setLoading(true);
    try {
      const url = searchTerm ? `${API_URL}/api/memories?q=${encodeURIComponent(searchTerm)}` : `${API_URL}/api/memories`;
      const res = await fetch(url);
      const data = await res.json();
      setMemories(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setMemories([]);
    } finally { setLoading(false); }
  }

  useEffect(() => { fetchList(); }, []); // on mount

  async function toggleFavorite(id) {
    try {
      await fetch(`${API_URL}/api/memories/${id}/favorite`, { method: "PUT" });
      setMemories(prev => prev.map(m => m.id === id ? { ...m, favorite: m.favorite ? 0 : 1 } : m));
    } catch (e) { console.error(e); fetchList(); }
  }

  function isSealed(m) {
    if (!m.sealed_until) return false;
    const until = new Date(m.sealed_until);
    return until > new Date();
  }

  return (
    <div>
      <div style={{display:"flex", gap:8, marginBottom:12, alignItems:"center"}}>
        <input className="input" aria-label="Search memories" placeholder="Search memories..." value={q} onChange={e => setQ(e.target.value)} onKeyDown={e=>{ if(e.key==="Enter") fetchList(); }} style={{flex:1}}/>
        <button className="button" onClick={fetchList}>Search</button>
        <button className="button secondary" onClick={()=>{ setQ(""); fetchList(""); }}>Clear</button>
      </div>

      <h2 className="section-title">Your Memories</h2>
      <div className="memory-grid">
        {loading && <div className="muted">Loading...</div>}
        {!loading && memories.length === 0 && <div className="muted">No memories yet</div>}

        {memories.map(m => (
          <article key={m.id} className="memory-card card">
            <div className="polaroid">
              {m.image ? <img src={m.image.startsWith("/") ? `${API_URL}${m.image}` : m.image} alt={m.title ? `Photo attached to ${m.title}` : "Attached memory photo"} width="600" height="400" /> : <div style={{width:150,height:110,display:"flex",alignItems:"center",justifyContent:"center",color:"var(--ink)"}}>No photo</div>}
            </div>

            <div className="memory-meta">
              {isSealed(m) ? (
                <div className="capsule-sealed">
                  <div style={{fontWeight:700}}>Sealed Memory</div>
                  <div className="muted">Opens on: {new Date(m.sealed_until).toLocaleDateString()}</div>
                </div>
              ) : (
                <>
                  <div style={{display:"flex", justifyContent:"space-between", gap:8}}>
                    <div>
                      <div className="memory-title">{m.title || <span className="muted">[No title]</span>}</div>
                      <div className="memory-summary">{m.summary || (m.text? m.text.slice(0,120)+"..." : "")}</div>
                    </div>

                    <div style={{display:"flex", flexDirection:"column", alignItems:"flex-end", gap:8}}>
                      <button onClick={() => toggleFavorite(m.id)} className={`star-btn ${m.favorite ? "fav" : ""}`} title={m.favorite ? "Unfavorite" : "Favorite"} aria-label={m.favorite ? "Remove from favorites" : "Add to favorites"}>★</button>
                      <div className="memory-time">{m.created_at ? new Date(m.created_at).toLocaleDateString() : ""}</div>
                    </div>
                  </div>

                  <div style={{display:"flex", gap:8, flexWrap:"wrap", marginTop:6}}>
                    {m.tags && m.tags.split(",").slice(0,5).map((t,i) => <span key={i} className="tag">{t.trim()}</span>)}
                    {m.mood && <span className="tag">{m.mood}</span>}
                  </div>

                  <div style={{display:"flex", gap:8, marginTop:8}}>
                    <button className="button" onClick={() => setSelected(m)}>View</button>
                    <button className="button secondary" onClick={() => navigator.clipboard?.writeText(m.text || "")}>Copy</button>
                  </div>
                </>
              )}
            </div>
          </article>
        ))}
      </div>

      {selected && <MemoryDetail memory={selected} onClose={() => setSelected(null)} onUpdated={fetchList} />}
    </div>
  );
}

export default function MemoryList() {
  const memories = JSON.parse(localStorage.getItem("memories") || "[]");

  return (
    <div>
      <h2 className="section-title">Your Memories</h2>
      <div className="memory-grid">
        {memories.map(m => {
          const locked = m.lockUntil && new Date(m.lockUntil) > new Date();
          return (
            <div key={m.id} className={`memory-card ${locked ? "locked" : ""}`}>
              {m.photo && <img src={m.photo} alt={m.title ? `Photo attached to ${m.title}` : "Attached memory photo"} width="600" height="400" />}
              <strong>{m.title || "Untitled"}</strong>
              <p>{locked ? "🔒 Locked" : m.text.slice(0, 80)}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

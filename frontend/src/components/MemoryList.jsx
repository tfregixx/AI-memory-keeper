export default function MemoryList() {
  const memories = JSON.parse(localStorage.getItem("memories") || "[]");

  return (
    <div className="memory-grid">
      {memories.map(m => {
        const locked = m.lockUntil && new Date(m.lockUntil) > new Date();
        return (
          <div key={m.id} className={`memory-card ${locked ? "locked" : ""}`}>
            {m.photo && <img src={m.photo} />}
            <strong>{m.title || "Untitled"}</strong>
            <p>{locked ? "🔒 Locked" : m.text.slice(0, 80)}</p>
          </div>
        );
      })}
    </div>
  );
}

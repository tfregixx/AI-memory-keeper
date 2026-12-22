import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../config";

function isLocked(memory) {
  if (!memory.sealed_until) return false;
  const unlockAt = new Date(`${memory.sealed_until}T23:59:59`);
  return !Number.isNaN(unlockAt.getTime()) && unlockAt > new Date();
}

export default function MemoryList() {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMemories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/memories`);
      const data = await response.json().catch(() => []);
      if (!response.ok) {
        throw new Error(data.error || `Could not load memories (HTTP ${response.status}).`);
      }
      setMemories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Load memories failed:", err);
      setError(
        err.message === "Failed to fetch"
          ? "Could not connect to the memory server. Please check the deployment settings and try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMemories();
    const handleUpdate = () => loadMemories();
    window.addEventListener("memories:updated", handleUpdate);
    return () => window.removeEventListener("memories:updated", handleUpdate);
  }, [loadMemories]);

  return (
    <section>
      <h2 className="section-title">Your Memories</h2>

      {loading && <p className="muted">Loading your memories...</p>}
      {error && (
        <div className="card" role="alert">
          <p className="save-error">{error}</p>
          <button className="button secondary" onClick={loadMemories} type="button">
            Try again
          </button>
        </div>
      )}
      {!loading && !error && memories.length === 0 && (
        <p className="muted">No memories yet. Write your first memory above.</p>
      )}

      <div className="memory-grid">
        {memories.map((memory) => {
          const locked = isLocked(memory);
          return (
            <article key={memory.id} className="memory-card">
              {memory.image && !locked && (
                <img
                  src={memory.image}
                  alt="Photo attached to this memory"
                  loading="lazy"
                  width="600"
                  height="400"
                />
              )}

              <div className="memory-meta">
                <strong>{memory.title || "Untitled memory"}</strong>
                {locked ? (
                  <p>🔒 Sealed memory — opens on {new Date(`${memory.sealed_until}T00:00:00`).toLocaleDateString()}.</p>
                ) : (
                  <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{memory.text}</p>
                )}
                {memory.mood && !locked && <span className="tag">{memory.mood}</span>}
                {memory.created_at && (
                  <p className="memory-time">
                    Saved {new Date(memory.created_at).toLocaleString()}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

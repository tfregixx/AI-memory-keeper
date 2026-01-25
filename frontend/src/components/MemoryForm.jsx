import { useState } from "react";

export default function MemoryForm() {
  const [text, setText] = useState("");
  const [lockUntil, setLockUntil] = useState("");
  const [photo, setPhoto] = useState(null);

  return (
    <div className="card">
      <h3>Write a Memory</h3>

      <textarea
        placeholder="Dear memory…"
        value={text}
        onChange={e => setText(e.target.value)}
      />

      <input type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])} />

      <label>Lock until date (optional)</label>
      <input type="date" value={lockUntil} onChange={e => setLockUntil(e.target.value)} />

      <button className="button">Keep this</button>
    </div>
  );
}

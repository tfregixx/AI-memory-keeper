import { useState } from "react";

export default function MemoryForm() {
  const [text, setText] = useState("");
  const [lockUntil, setLockUntil] = useState("");
  const [photo, setPhoto] = useState(null);

  return (
    <div className="card">
      <h2>Write a Memory</h2>

      <label htmlFor="memory-text">Write your memory</label>
      <textarea
        id="memory-text"
        placeholder="Dear memory…"
        value={text}
        onChange={e => setText(e.target.value)}
      />

      <label htmlFor="memory-photo">Add a photo</label>
      <input id="memory-photo" type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])} />

      <label htmlFor="memory-lock-date">Lock until date (optional)</label>
      <input id="memory-lock-date" type="date" value={lockUntil} onChange={e => setLockUntil(e.target.value)} />

      <button className="button">Keep this</button>
    </div>
  );
}
